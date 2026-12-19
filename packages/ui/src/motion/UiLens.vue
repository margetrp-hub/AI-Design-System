<script setup lang="ts">
// Internal optical layer. Foreground content never enters the displacement filter.
import { computed, ref, useId, watch, onMounted, onUnmounted } from 'vue'
import { buildLiquidLensMaps, type LiquidLensMaps } from '@ai-design-system/effects'
import { useUiTheme } from '../core/theme'
const props=withDefaults(defineProps<{depth?:number;bend?:number;dispersion?:number;zoom?:number}>(),{depth:0.45,bend:0.9,dispersion:1,zoom:1})
const theme=useUiTheme()
const element=ref<HTMLElement>(),maps=ref<LiquidLensMaps|null>(null),enabled=ref(false),bounds=ref({width:1,height:1}),filterVer=ref(0)
const id='ui-lens-'+useId().replace(/[^a-zA-Z0-9_-]/g,'')
const filterId=computed(()=>`${id}-${filterVer.value}`)
let observer:ResizeObserver|undefined
let reduceTransQuery:MediaQueryList|null=null
let frame=0
let dispFrame=0
let lastW=0
let lastH=0
let lastDesign=''
let lastDark=false
let lastDepth=-1
let lastBend=-1
let lastZoom=-1
function isTransparencySuppressed(el:HTMLElement){
 return Boolean(reduceTransQuery?.matches && !el.closest('[data-ui-force-glass="true"]'))
}
function measure(){
 frame=0
 const el=element.value;if(!el)return
 if(isTransparencySuppressed(el)){
  if(maps.value){maps.value=null;lastW=0;lastH=0}
  return
 }
 const {width,height}=el.getBoundingClientRect();if(!width||!height)return
 const roundW=Math.round(width),roundH=Math.round(height),design=theme?.value.design??''
 const dark=theme?.value.mode==='dark'||Boolean(el.closest('[data-ui-mode="dark"]'))
 const depth=props.depth,bend=props.bend,zoom=props.zoom
 if(roundW===lastW&&roundH===lastH&&design===lastDesign&&dark===lastDark&&depth===lastDepth&&bend===lastBend&&zoom===lastZoom&&maps.value)return
 lastW=roundW;lastH=roundH;lastDesign=design;lastDark=dark;lastDepth=depth;lastBend=bend;lastZoom=zoom
 bounds.value={width,height}
 const radius=parseFloat(getComputedStyle(el).borderTopLeftRadius)||0
 maps.value=buildLiquidLensMaps({width,height,radius,dark,depth,bend,zoom})
 filterVer.value++
}
const scheduleMeasure=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(measure)}
const hasMaps=computed(()=>enabled.value&&Boolean(maps.value))
const scales=computed(()=>{
 const r=maps.value?.reach??0
 const spread=0.18*Math.max(0,Math.min(3,props.dispersion))
 return {r:(r*(1+spread)).toFixed(2),g:r.toFixed(2),b:(r*Math.max(0,1-spread)).toFixed(2)}
})
const lensStyle=computed(()=>{
 if(!hasMaps.value||!maps.value)return undefined
 return {'--ui-refraction':`url(#${filterId.value})`,'--ui-lens-rim':`url("${maps.value.rimUrl}")`}
})
onMounted(()=>{
 // Chromium implements SVG backdrop displacement. Other engines retain CSS glass.
 enabled.value=/Chrome|Chromium|Edg\//.test(navigator.userAgent)
 reduceTransQuery=typeof window!=='undefined'&&typeof window.matchMedia==='function'?window.matchMedia('(prefers-reduced-transparency: reduce)'):null
 if(enabled.value){
  reduceTransQuery?.addEventListener?.('change',scheduleMeasure)
  observer=new ResizeObserver(scheduleMeasure)
  if(element.value)observer.observe(element.value)
 }
})
watch(()=>[theme?.value.design,theme?.value.mode,props.depth,props.bend,props.zoom],()=>{if(enabled.value)scheduleMeasure()},{flush:'post'})
watch(()=>props.dispersion,()=>{if(hasMaps.value){cancelAnimationFrame(dispFrame);dispFrame=requestAnimationFrame(()=>{filterVer.value++})}},{flush:'post'})
onUnmounted(()=>{observer?.disconnect();reduceTransQuery?.removeEventListener?.('change',scheduleMeasure);cancelAnimationFrame(frame);cancelAnimationFrame(dispFrame)})
</script>
<template>
 <span ref="element" aria-hidden="true" class="ui-lens" :data-refraction="hasMaps" :data-rim="hasMaps ? 'true' : undefined" :style="lensStyle">
  <svg v-if="hasMaps && maps" class="ui-lens-definition" width="0" height="0" focusable="false"><defs><filter :id="filterId" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" x="0" y="0" :width="bounds.width" :height="bounds.height" color-interpolation-filters="sRGB"><feImage :href="maps.acrossUrl" x="0" y="0" :width="bounds.width" :height="bounds.height" preserveAspectRatio="none" result="across-raw"/><feImage :href="maps.downUrl" x="0" y="0" :width="bounds.width" :height="bounds.height" preserveAspectRatio="none" result="down-raw"/><feComponentTransfer in="across-raw" result="across"><feFuncA type="linear" slope="0" intercept="0.5"/></feComponentTransfer><feComponentTransfer in="down-raw" result="down"><feFuncA type="linear" slope="0" intercept="0.5"/></feComponentTransfer><feDisplacementMap in="SourceGraphic" in2="across" :scale="scales.r" xChannelSelector="R" yChannelSelector="A" result="r-x"/><feDisplacementMap in="r-x" in2="down" :scale="scales.r" xChannelSelector="A" yChannelSelector="R" result="r-xy"/><feColorMatrix in="r-xy" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.3333 0" result="ch-r"/><feDisplacementMap in="SourceGraphic" in2="across" :scale="scales.g" xChannelSelector="R" yChannelSelector="A" result="g-x"/><feDisplacementMap in="g-x" in2="down" :scale="scales.g" xChannelSelector="A" yChannelSelector="R" result="g-xy"/><feColorMatrix in="g-xy" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 0.3333 0" result="ch-g"/><feDisplacementMap in="SourceGraphic" in2="across" :scale="scales.b" xChannelSelector="R" yChannelSelector="A" result="b-x"/><feDisplacementMap in="b-x" in2="down" :scale="scales.b" xChannelSelector="A" yChannelSelector="R" result="b-xy"/><feColorMatrix in="b-xy" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 0.3333 0" result="ch-b"/><feComposite in="ch-r" in2="ch-g" operator="arithmetic" k2="1" k3="1" result="rg"/><feComposite in="rg" in2="ch-b" operator="arithmetic" k2="1" k3="1" result="rgb"/><feColorMatrix in="rgb" type="matrix" values="3 0 0 0 0  0 3 0 0 0  0 0 3 0 0  0 0 0 1 0"/></filter></defs></svg>
 </span>
</template>
