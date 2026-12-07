const ALIGNS = [
  [],
  [6, 18],
  [6, 22],
  [6, 26],
  [6, 30],
  [6, 34],
  [6, 22, 38],
  [6, 24, 42],
  [6, 26, 46],
  [6, 28, 50],
];

// [ecPerBlock, b1, d1, b2, d2] for versions 1..10
const RS_TABLE = {
  L: [
    [7, 1, 19, 0, 0],
    [10, 1, 34, 0, 0],
    [15, 1, 55, 0, 0],
    [20, 1, 80, 0, 0],
    [26, 1, 108, 0, 0],
    [18, 2, 68, 0, 0],
    [20, 2, 78, 0, 0],
    [24, 2, 97, 0, 0],
    [30, 2, 116, 0, 0],
    [18, 2, 68, 2, 69],
  ],
  M: [
    [10, 1, 16, 0, 0],
    [16, 1, 28, 0, 0],
    [26, 1, 44, 0, 0],
    [18, 2, 32, 0, 0],
    [24, 2, 43, 0, 0],
    [16, 4, 27, 0, 0],
    [18, 4, 31, 0, 0],
    [22, 2, 38, 2, 39],
    [22, 3, 36, 2, 37],
    [26, 4, 43, 1, 44],
  ],
  Q: [
    [13, 1, 13, 0, 0],
    [22, 1, 22, 0, 0],
    [18, 2, 17, 0, 0],
    [26, 2, 24, 0, 0],
    [18, 2, 15, 2, 16],
    [24, 4, 19, 0, 0],
    [18, 2, 14, 4, 15],
    [22, 4, 18, 2, 19],
    [20, 4, 16, 4, 17],
    [24, 6, 19, 2, 20],
  ],
  H: [
    [17, 1, 9, 0, 0],
    [28, 1, 16, 0, 0],
    [22, 2, 13, 0, 0],
    [16, 4, 9, 0, 0],
    [22, 2, 11, 2, 12],
    [28, 4, 15, 0, 0],
    [26, 4, 13, 1, 14],
    [26, 4, 14, 2, 15],
    [24, 4, 12, 4, 13],
    [28, 6, 15, 2, 16],
  ],
};

const ECC_BITS = { L: 1, M: 0, Q: 3, H: 2 };

const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();

function gfMul(a, b) {
  return a === 0 || b === 0 ? 0 : GF_EXP[(GF_LOG[a] + GF_LOG[b]) % 255];
}

function computeRsEcc(data, ecCount) {
  let poly = new Uint8Array([1]);
  for (let i = 0; i < ecCount; i++) {
    const next = new Uint8Array(poly.length + 1);
    const factor = GF_EXP[i];
    for (let j = 0; j < poly.length; j++) {
      next[j] = (next[j] ^ poly[j]) & 0xff;
      next[j + 1] = (next[j + 1] ^ gfMul(poly[j], factor)) & 0xff;
    }
    poly = next;
  }
  const rem = new Uint8Array(ecCount);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    for (let j = 0; j < ecCount - 1; j++) rem[j] = rem[j + 1];
    rem[ecCount - 1] = 0;
    if (factor !== 0) {
      for (let j = 0; j < ecCount; j++) {
        rem[j] = (rem[j] ^ gfMul(poly[j + 1], factor)) & 0xff;
      }
    }
  }
  return rem;
}

function formatBits(eccCode, mask) {
  const data = (eccCode << 3) | (mask & 7);
  let rem = data << 10;
  for (let bit = 14; bit >= 10; bit--) {
    if ((rem >>> bit) & 1) rem ^= 0b10100110111 << (bit - 10);
  }
  return (((data << 10) | rem) ^ 0x5412) & 0x7fff;
}

function versionBits(version) {
  let rem = version << 12;
  for (let bit = 17; bit >= 12; bit--) {
    if ((rem >>> bit) & 1) rem ^= 0b1111100100101 << (bit - 12);
  }
  return ((version << 12) | rem) & 0x3ffff;
}

function isMaskDark(mask, r, c) {
  switch (mask) {
    case 0: return ((r + c) & 1) === 0;
    case 1: return (r & 1) === 0;
    case 2: return c % 3 === 0;
    case 3: return (r + c) % 3 === 0;
    case 4: return (((r >> 1) + Math.floor(c / 3)) & 1) === 0;
    case 5: return ((r * c) & 1) + ((r * c) % 3) === 0;
    case 6: return ((((r * c) & 1) + ((r * c) % 3)) & 1) === 0;
    case 7: return ((((r + c) & 1) + ((r * c) % 3)) & 1) === 0;
    default: return false;
  }
}

function scoreMask(grid, n) {
  let penalty = 0;
  let dark = 0;
  for (let r = 0; r < n; r++) {
    let runC = grid[r * n];
    let runL = 1;
    let colRunC = grid[r];
    let colRunL = 1;
    for (let c = 0; c < n; c++) {
      const v = grid[r * n + c];
      if (v) dark++;
      if (c > 0) {
        if (v === runC) runL++;
        else {
          if (runL >= 5) penalty += 3 + (runL - 5);
          runC = v;
          runL = 1;
        }
        const cv = grid[c * n + r];
        if (cv === colRunC) colRunL++;
        else {
          if (colRunL >= 5) penalty += 3 + (colRunL - 5);
          colRunC = cv;
          colRunL = 1;
        }
      }
      if (r < n - 1 && c < n - 1) {
        if (v === grid[r * n + c + 1] && v === grid[(r + 1) * n + c] && v === grid[(r + 1) * n + c + 1]) {
          penalty += 3;
        }
      }
    }
    if (runL >= 5) penalty += 3 + (runL - 5);
    if (colRunL >= 5) penalty += 3 + (colRunL - 5);
  }
  const hasFinderSeq = (at, step) => {
    for (let i = 0; i <= n - 11; i++) {
      const b = (k) => grid[at + (i + k) * step];
      const p1 = b(0) && !b(1) && b(2) && b(3) && b(4) && !b(5) && b(6) && !b(7) && !b(8) && !b(9) && !b(10);
      const p2 = !b(0) && !b(1) && !b(2) && !b(3) && b(4) && !b(5) && b(6) && b(7) && b(8) && !b(9) && b(10);
      if (p1 || p2) penalty += 40;
    }
  };
  for (let i = 0; i < n; i++) {
    hasFinderSeq(i * n, 1);
    hasFinderSeq(i, n);
  }
  penalty += Math.floor(Math.abs((dark * 100) / (n * n) - 50) / 5) * 10;
  return penalty;
}

/**
 * Zero-dependency ISO/IEC 18004 QR matrix encoder (Versions 1-10, Byte Mode UTF-8).
 * Safely truncates overlong payloads instead of throwing.
 */
export function encodeQrMatrix(text, options = {}) {
  const ecc = RS_TABLE[options.ecc] ? options.ecc : "M";
  const raw = String(text ?? "");
  const encoded = new TextEncoder().encode(raw.length ? raw : " ");
  const table = RS_TABLE[ecc];

  let versionIdx = table.length - 1;
  for (let i = 0; i < table.length; i++) {
    const [, b1, d1, b2, d2] = table[i];
    const dataBytes = b1 * d1 + b2 * d2;
    const hdrBytes = i + 1 >= 10 ? 3 : 2;
    if (encoded.length <= dataBytes - hdrBytes) {
      versionIdx = i;
      break;
    }
  }

  const version = versionIdx + 1;
  const size = 17 + version * 4;
  const [ecPerBlock, b1, d1, b2, d2] = table[versionIdx];
  const dataBytes = b1 * d1 + b2 * d2;
  const countBits = version >= 10 ? 16 : 8;
  const maxBytes = Math.max(0, dataBytes - (countBits === 16 ? 3 : 2));
  const payload = encoded.length > maxBytes ? encoded.subarray(0, maxBytes) : encoded;

  const bits = [];
  const pushBits = (val, len) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1);
  };
  pushBits(0b0100, 4);
  pushBits(payload.length, countBits);
  for (let i = 0; i < payload.length; i++) pushBits(payload[i], 8);
  const term = Math.min(4, dataBytes * 8 - bits.length);
  pushBits(0, term);
  while (bits.length % 8 !== 0) bits.push(0);

  const dataCw = new Uint8Array(dataBytes);
  let idx = 0;
  for (let i = 0; i < bits.length; i += 8) {
    let v = 0;
    for (let k = 0; k < 8; k++) v = (v << 1) | bits[i + k];
    dataCw[idx++] = v;
  }
  for (let tog = 0; idx < dataBytes; tog ^= 1) {
    dataCw[idx++] = tog === 0 ? 0xec : 0x11;
  }

  const dBlocks = [];
  const eBlocks = [];
  let off = 0;
  for (let i = 0; i < b1; i++) {
    const sl = dataCw.subarray(off, off + d1);
    dBlocks.push(sl);
    eBlocks.push(computeRsEcc(sl, ecPerBlock));
    off += d1;
  }
  for (let i = 0; i < b2; i++) {
    const sl = dataCw.subarray(off, off + d2);
    dBlocks.push(sl);
    eBlocks.push(computeRsEcc(sl, ecPerBlock));
    off += d2;
  }

  const codewords = new Uint8Array(dataBytes + (b1 + b2) * ecPerBlock);
  let out = 0;
  const maxD = Math.max(d1, d2);
  for (let i = 0; i < maxD; i++) {
    for (const blk of dBlocks) if (i < blk.length) codewords[out++] = blk[i];
  }
  for (let i = 0; i < ecPerBlock; i++) {
    for (const blk of eBlocks) codewords[out++] = blk[i];
  }

  const base = new Uint8Array(size * size);
  const func = new Uint8Array(size * size);
  const setF = (r, c, dark) => {
    if (r < 0 || r >= size || c < 0 || c >= size) return;
    base[r * size + c] = dark ? 1 : 0;
    func[r * size + c] = 1;
  };
  const finder = (top, left) => {
    for (let r = -1; r <= 7; r++) {
      for (let c = -1; c <= 7; c++) {
        const dark =
          r >= 0 && r <= 6 && c >= 0 && c <= 6 &&
          (r === 0 || r === 6 || c === 0 || c === 6 || (r >= 2 && r <= 4 && c >= 2 && c <= 4));
        setF(top + r, left + c, dark);
      }
    }
  };
  finder(0, 0);
  finder(0, size - 7);
  finder(size - 7, 0);

  for (let i = 8; i < size - 8; i++) {
    setF(6, i, i % 2 === 0);
    setF(i, 6, i % 2 === 0);
  }
  setF(4 * version + 9, 8, true);

  const aligns = ALIGNS[versionIdx];
  for (const ay of aligns) {
    for (const ax of aligns) {
      if ((ay <= 8 && ax <= 8) || (ay <= 8 && ax >= size - 9) || (ay >= size - 9 && ax <= 8)) continue;
      for (let r = -2; r <= 2; r++) {
        for (let c = -2; c <= 2; c++) {
          setF(ay + r, ax + c, Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0));
        }
      }
    }
  }

  for (let i = 0; i <= 8; i++) {
    if (i !== 6) {
      func[8 * size + i] = 1;
      func[i * size + 8] = 1;
    }
    if (i < 8) {
      func[8 * size + (size - 1 - i)] = 1;
      func[(size - 1 - i) * size + 8] = 1;
    }
  }

  if (version >= 7) {
    const vb = versionBits(version);
    for (let i = 0; i < 18; i++) {
      const bit = ((vb >>> i) & 1) === 1;
      const a = Math.floor(i / 3);
      const b = i % 3;
      setF(a, size - 11 + b, bit);
      setF(size - 11 + b, a, bit);
    }
  }

  let bitIdx = 0;
  const totalBits = codewords.length * 8;
  let up = true;
  for (let rightCol = size - 1; rightCol >= 1; rightCol -= 2) {
    if (rightCol === 6) rightCol = 5;
    for (let step = 0; step < size; step++) {
      const r = up ? size - 1 - step : step;
      for (const offset of [0, -1]) {
        const c = rightCol + offset;
        if (!func[r * size + c]) {
          let bit = 0;
          if (bitIdx < totalBits) {
            bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
            bitIdx++;
          }
          base[r * size + c] = bit;
        }
      }
    }
    up = !up;
  }

  let bestScore = Infinity;
  let best = base;
  const eccCode = ECC_BITS[ecc];
  for (let mask = 0; mask < 8; mask++) {
    const cand = new Uint8Array(base);
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!func[r * size + c] && isMaskDark(mask, r, c)) {
          cand[r * size + c] ^= 1;
        }
      }
    }
    const fmt = formatBits(eccCode, mask);
    for (let i = 0; i < 15; i++) {
      const dark = (fmt >>> i) & 1;
      if (i < 6) cand[i * size + 8] = dark;
      else if (i === 6) cand[7 * size + 8] = dark;
      else if (i === 7) cand[8 * size + 8] = dark;
      else if (i === 8) cand[8 * size + 7] = dark;
      else cand[8 * size + (14 - i)] = dark;

      if (i < 8) cand[8 * size + (size - 1 - i)] = dark;
      else cand[(size - 15 + i) * size + 8] = dark;
    }
    const s = scoreMask(cand, size);
    if (s < bestScore) {
      bestScore = s;
      best = cand;
    }
  }

  return { size, version, ecc, modules: best };
}
