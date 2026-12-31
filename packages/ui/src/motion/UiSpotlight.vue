<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useReducedMotion } from '../core/motion-preference'
const props=withDefaults(defineProps<{label?:string;disabled?:boolean;tilt?:boolean;maxTilt?:number}>(),{label:'互动表面',tilt:false,maxTilt:4})
const reduced=useReducedMotion()
const root=ref<HTMLElement>()
let pointerRaf=0
let pendingX=0
let pendingY=0
let cachedRect:DOMRect|null=null
function refreshRect(){
  if(root.value)cachedRect=root.value.getBoundingClientRect()
}
function applySpot(x:string,y:string){
  root.value?.style.setProperty('--ui-spot-x',x)
  root.value?.style.setProperty('--ui-spot-y',y)
}
function applyTilt(rx:string,ry:string){
  root.value?.style.setProperty('--ui-tilt-x',rx)
  root.value?.style.setProperty('--ui-tilt-y',ry)
}
function flushSpot(){
  pointerRaf=0
  const el=root.value
  if(!el)return
  const r=cachedRect??(cachedRect=el.getBoundingClientRect())
  const lx=pendingX-r.left
  const ly=pendingY-r.top
  applySpot(`${lx}px`,`${ly}px`)
  if(props.tilt&&r.width>0&&r.height>0){
    const cap=Math.max(0,Math.min(4,Number(props.maxTilt)||4))
    const nx=(lx/r.width-0.5)*2
    const ny=(ly/r.height-0.5)*2
    applyTilt(`${(-ny*cap).toFixed(2)}deg`,`${(nx*cap).toFixed(2)}deg`)
  }
}
function move(e:PointerEvent){
  if(props.disabled||reduced.value||e.pointerType==='touch')return
  pendingX=e.clientX
  pendingY=e.clientY
  if(!pointerRaf)pointerRaf=requestAnimationFrame(flushSpot)
}
function leave(){
  cachedRect=null
  if(props.tilt)applyTilt('0deg','0deg')
}
onMounted(()=>applySpot('50%','50%'))
onUnmounted(()=>{if(pointerRaf){cancelAnimationFrame(pointerRaf);pointerRaf=0}})
</script>
<template><section ref="root" class="ui-spotlight" :aria-label="label" :data-disabled="disabled||reduced" :data-tilt="tilt&&!disabled&&!reduced?'true':undefined" @pointerenter="refreshRect" @pointermove="move" @pointerleave="leave"><div><slot/></div></section></template>
