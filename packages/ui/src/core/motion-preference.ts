import { computed, onMounted, onUnmounted, ref } from "vue";
import { useUiTheme } from "./theme";

const sharedReduced = ref(true);
let subscriberCount = 0;
let sharedMedia: MediaQueryList | undefined;

const updateSharedReduced = () => {
  sharedReduced.value = sharedMedia?.matches ?? true;
};

export function useReducedMotion() {
  const theme = useUiTheme();
  onMounted(() => {
    subscriberCount += 1;
    if (subscriberCount === 1 && typeof matchMedia === "function") {
      sharedMedia = matchMedia("(prefers-reduced-motion: reduce)");
      updateSharedReduced();
      sharedMedia.addEventListener("change", updateSharedReduced);
    } else if (sharedMedia) {
      updateSharedReduced();
    }
  });
  onUnmounted(() => {
    subscriberCount = Math.max(0, subscriberCount - 1);
    if (subscriberCount === 0 && sharedMedia) {
      sharedMedia.removeEventListener("change", updateSharedReduced);
      sharedMedia = undefined;
    }
  });
  return computed(() => sharedReduced.value || theme?.value.motion === "none");
}
