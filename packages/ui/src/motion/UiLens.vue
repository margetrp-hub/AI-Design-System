<script setup lang="ts">
// Internal optical layer. Foreground content never enters the displacement filter.
import { ref, useId, watch, onMounted, onUnmounted } from 'vue'
import { buildLiquidLensDataUrl } from '@ai-design-system/effects'
import { useUiTheme } from '../core/theme'
const theme=useUiTheme()
const element=ref<HTMLElement>(),map=ref(''),enabled=ref(false),bounds=ref({width:1,height:1})
const id='ui-lens-'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
let observer:ResizeObserver|undefined
let frame=0
let lastW=0
let lastH=0
let lastDesign=''
function measure(){
 const el=element.value;if(!el)return
 const {width,height}=el.getBoundingClientRect();if(!width||!height)return
 const roundW=Math.round(width),roundH=Math.round(height),design=theme?.value.design??''
 if(roundW===lastW&&roundH===lastH&&design===lastDesign&&map.value)return
 lastW=roundW;lastH=roundH;lastDesign=design
 bounds.value={width,height}
 const radius=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0
 map.value=buildLiquidLensDataUrl({width,height,radius})
}
onMounted(()=>{
 // Chromium implements SVG backdrop displacement. Other engines retain CSS glass.
 enabled.value=/Chrome|Chromium|Edg\//.test(navigator.userAgent)
 if(enabled.value){observer=new ResizeObserver(()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)});if(element.value)observer.observe(element.value)}
})
watch(()=>theme?.value.design,()=>{if(enabled.value){cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)}},{flush:'post'})
onUnmounted(()=>{observer?.disconnect();cancelAnimationFrame(frame)})
</script>
<template>
 <span ref="element" aria-hidden="true" class="ui-lens" :data-refraction="enabled&&!!map" :style="enabled&&map?{'--ui-refraction':`url(#${id})`}:undefined">
  <svg v-if="enabled&&map" class="ui-lens-definition" width="0" height="0" focusable="false"><defs><filter :id="id" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" :width="bounds.width" :height="bounds.height" color-interpolation-filters="sRGB"><feImage :href="map" x="0" y="0" :width="bounds.width" :height="bounds.height" preserveAspectRatio="none" result="lens-map"/><feDisplacementMap in="SourceGraphic" in2="lens-map" scale="28" xChannelSelector="R" yChannelSelector="G"/></filter></defs></svg>
 </span>
</template>
