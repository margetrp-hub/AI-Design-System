<script setup lang="ts">
import type { Decoration, Material } from '@ai-design-system/tokens'
import { attachLiquidPress } from '@ai-design-system/effects'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'
import { useUiTheme } from '../core/theme'
import UiLens from '../motion/UiLens.vue'
const props=defineProps<{decoration?:Decoration;material?:Material;glassVariant?:'clear'|'regular'|'tinted';interactive?:boolean;lensDepth?:number;lensBend?:number;lensDispersion?:number;lensZoom?:number}>()
const theme=useUiTheme()
const activeMaterial=computed(()=>props.material??theme?.value.material??'solid')
const activeDecoration=computed(()=>props.decoration??theme?.value.decoration??'none')
const activeGlass=computed(()=>props.glassVariant??theme?.value.glassVariant??'regular')
const root=ref<HTMLElement>()
let lightRaf=0
let pendingX=0
let pendingY=0
function applyLight(x:string,y:string){
  root.value?.style.setProperty('--ui-light-x',x)
  root.value?.style.setProperty('--ui-light-y',y)
}
function resetLight(){
  if(lightRaf){cancelAnimationFrame(lightRaf);lightRaf=0}
  applyLight('35%','0%')
}
function flushLight(){
  lightRaf=0
  const el=root.value
  if(!el)return
  const box=el.getBoundingClientRect()
  if(box.width<=0||box.height<=0)return
  applyLight(`${(pendingX-box.left)/box.width*100}%`,`${(pendingY-box.top)/box.height*100}%`)
}
function move(event:PointerEvent){
  if(activeMaterial.value!=='liquid'||event.pointerType==='touch'||matchMedia('(prefers-reduced-motion:reduce)').matches)return
  pendingX=event.clientX
  pendingY=event.clientY
  if(!lightRaf)lightRaf=requestAnimationFrame(flushLight)
}
let cleanupPress:(() => void)|undefined
watch(
  () => [root.value, props.interactive] as const,
  ([el, isInteractive], _prev, onCleanup) => {
    cleanupPress?.()
    cleanupPress = undefined
    if (el && isInteractive) {
      cleanupPress = attachLiquidPress(el)
    }
    onCleanup(() => {
      cleanupPress?.()
      cleanupPress = undefined
    })
  },
  { flush: 'post', immediate: true },
)
onMounted(()=>applyLight('35%','0%'))
onUnmounted(()=>{cleanupPress?.();cleanupPress=undefined;if(lightRaf){cancelAnimationFrame(lightRaf);lightRaf=0}})
</script>
<template><div ref="root" class="ui-surface" :data-decoration="activeDecoration" :data-material="activeMaterial" :data-ui-glass="activeGlass" :data-interactive="interactive ? 'true' : undefined" @pointermove="move" @pointerleave="resetLight"><UiLens v-if="activeMaterial==='liquid'" :depth="lensDepth" :bend="lensBend" :dispersion="lensDispersion" :zoom="lensZoom"/><div class="ui-surface-content"><slot /></div></div></template>
