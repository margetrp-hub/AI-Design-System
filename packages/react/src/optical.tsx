"use client";
import {
  useEffect,
  useRef,
  type ComponentPropsWithoutRef,
} from "react";
import {
  mountLiquidGlassDock,
  mountOpticalCommandBar,
  mountMagneticVernier,
  mountOrbitalMagnifier,
  mountLiquidMorphButton,
  mountGyroResonator,
  type LiquidGlassDockHandle,
  type OpticalCommandBarHandle,
  type MagneticVernierHandle,
  type OpticalSimpleHandle,
  type LiquidMorphButtonHandle,
  type OpticalDockItem,
  type OpticalCommandItem,
  type MorphButtonPhase,
} from "@ai-design-system/effects";

export interface UiLiquidGlassDockProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onSelect"> {
  items?: OpticalDockItem[];
  activeIndex?: number;
  paused?: boolean;
  autoCycle?: boolean;
  label?: string;
  onSelect?: (index: number, item: OpticalDockItem) => void;
}

export function UiLiquidGlassDock({
  items,
  activeIndex,
  paused = false,
  autoCycle = true,
  label = "液态玻璃悬浮 Dock",
  onSelect,
  className = "",
  ...rest
}: UiLiquidGlassDockProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<LiquidGlassDockHandle | null>(null);
  const cb = useRef(onSelect);
  cb.current = onSelect;

  useEffect(() => {
    handle.current = mountLiquidGlassDock(host.current!, {
      items,
      activeIndex,
      paused,
      autoCycle,
      onSelect: (idx, item) => cb.current?.(idx, item),
    });
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.update({ items, activeIndex, paused });
  }, [items, activeIndex, paused]);

  return (
    <div
      {...rest}
      ref={host}
      className={("ui-optical-stage ui-liquid-glass-dock " + className).trim()}
      role="region"
      aria-label={label}
    />
  );
}

export interface UiOpticalCommandBarProps extends ComponentPropsWithoutRef<"div"> {
  commands?: OpticalCommandItem[];
  paused?: boolean;
  label?: string;
  onCommand?: (index: number, item: OpticalCommandItem) => void;
}

export function UiOpticalCommandBar({
  commands,
  paused = false,
  label = "光学扫光命令栏",
  onCommand,
  className = "",
  ...rest
}: UiOpticalCommandBarProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<OpticalCommandBarHandle | null>(null);
  const cb = useRef(onCommand);
  cb.current = onCommand;

  useEffect(() => {
    handle.current = mountOpticalCommandBar(host.current!, {
      commands,
      paused,
      onCommand: (idx, item) => cb.current?.(idx, item),
    });
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.update({ commands, paused });
  }, [commands, paused]);

  return (
    <div
      {...rest}
      ref={host}
      className={("ui-optical-stage ui-optical-command-bar " + className).trim()}
      role="region"
      aria-label={label}
    />
  );
}

export interface UiMagneticVernierProps
  extends Omit<ComponentPropsWithoutRef<"div">, "onChange"> {
  minMm?: number;
  maxMm?: number;
  valueMm?: number;
  paused?: boolean;
  label?: string;
  onChange?: (focalMm: number) => void;
}

export function UiMagneticVernier({
  minMm = 16,
  maxMm = 85,
  valueMm,
  paused = false,
  label = "精密磁吸游标尺",
  onChange,
  className = "",
  ...rest
}: UiMagneticVernierProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<MagneticVernierHandle | null>(null);
  const cb = useRef(onChange);
  cb.current = onChange;

  useEffect(() => {
    handle.current = mountMagneticVernier(host.current!, {
      minMm,
      maxMm,
      valueMm,
      paused,
      onChange: (mm) => cb.current?.(mm),
    });
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.update({ valueMm, paused });
  }, [valueMm, paused]);

  return (
    <div
      {...rest}
      ref={host}
      className={("ui-optical-stage ui-magnetic-vernier " + className).trim()}
      role="slider"
      aria-label={label}
      aria-valuemin={minMm}
      aria-valuemax={maxMm}
      aria-valuenow={valueMm}
    />
  );
}

export interface UiOrbitalMagnifierProps extends ComponentPropsWithoutRef<"div"> {
  title?: string;
  paused?: boolean;
  label?: string;
}

export function UiOrbitalMagnifier({
  title = "Optics",
  paused = false,
  label = "轨道光学放大镜",
  className = "",
  ...rest
}: UiOrbitalMagnifierProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<OpticalSimpleHandle | null>(null);

  useEffect(() => {
    handle.current = mountOrbitalMagnifier(host.current!, { title, paused });
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.update({ title, paused });
  }, [title, paused]);

  return (
    <div
      {...rest}
      ref={host}
      className={("ui-optical-stage ui-orbital-magnifier " + className).trim()}
      role="img"
      aria-label={label}
    />
  );
}

export interface UiLiquidMorphButtonProps extends ComponentPropsWithoutRef<"div"> {
  phase?: MorphButtonPhase;
  progress?: number;
  paused?: boolean;
  label?: string;
  onPhaseChange?: (phase: MorphButtonPhase) => void;
}

export function UiLiquidMorphButton({
  phase,
  progress,
  paused = false,
  label = "液态玻璃变形胶囊按钮",
  onPhaseChange,
  className = "",
  ...rest
}: UiLiquidMorphButtonProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<LiquidMorphButtonHandle | null>(null);
  const cb = useRef(onPhaseChange);
  cb.current = onPhaseChange;

  useEffect(() => {
    handle.current = mountLiquidMorphButton(host.current!, {
      phase,
      progress,
      paused,
      onPhaseChange: (next) => cb.current?.(next),
    });
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.update({ phase, progress, paused });
  }, [phase, progress, paused]);

  return (
    <div
      {...rest}
      ref={host}
      className={("ui-optical-stage ui-liquid-morph-button " + className).trim()}
      role="button"
      tabIndex={0}
      aria-label={label}
    />
  );
}

export interface UiGyroResonatorProps extends ComponentPropsWithoutRef<"div"> {
  paused?: boolean;
  label?: string;
}

export function UiGyroResonator({
  paused = false,
  label = "3D 陀螺光学谐振仪",
  className = "",
  ...rest
}: UiGyroResonatorProps) {
  const host = useRef<HTMLDivElement>(null);
  const handle = useRef<OpticalSimpleHandle | null>(null);

  useEffect(() => {
    handle.current = mountGyroResonator(host.current!, { paused });
    return () => {
      handle.current?.destroy();
      handle.current = null;
    };
  }, []);

  useEffect(() => {
    handle.current?.update({ paused });
  }, [paused]);

  return (
    <div
      {...rest}
      ref={host}
      className={("ui-optical-stage ui-gyro-resonator " + className).trim()}
      role="img"
      aria-label={label}
    />
  );
}
