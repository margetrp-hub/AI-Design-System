<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue'
import { useReducedMotion } from '../core/motion-preference'
withDefaults(defineProps<{label?:string;disabled?:boolean}>(),{label:'互动表面'})
const reduced=useReducedMotion()
const root=ref<HTMLElement>()
let pointerRaf=0
let pendingX=0
let pendingY=0
function applySpot(x:string,y:string){
  root.value?.style.setProperty('--ui-spot-x',x)
  root.value?.style.setProperty('--ui-spot-y',y)
}
function flushSpot(){
  pointerRaf=0
  const el=root.value
  if(!el)return
  const r=el.getBoundingClientRect()
  applySpot(`${pendingX-r.left}px`,`${pendingY-r.top}px`)
}
function move(e:PointerEvent){
  if(reduced.value||e.pointerType==='touch')return
  pendingX=e.clientX
  pendingY=e.clientY
  if(!pointerRaf)pointerRaf=requestAnimationFrame(flushSpot)
}
onMounted(()=>applySpot('50%','50%'))
onUnmounted(()=>{if(pointerRaf){cancelAnimationFrame(pointerRaf);pointerRaf=0}})
</script>
<template><section ref="root" class="ui-spotlight" :aria-label="label" :data-disabled="disabled||reduced" @pointermove="move"><div><slot/></div></section></template>
