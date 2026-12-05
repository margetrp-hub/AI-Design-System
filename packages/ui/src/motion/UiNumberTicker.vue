<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useReducedMotion } from '../core/motion-preference'
const props=withDefaults(defineProps<{value:number;duration?:number;decimals?:number;locale?:string;label?:string}>(),{duration:650,decimals:0,locale:'zh-CN'})
const reduced=useReducedMotion(),display=ref(props.value)
const visualEl=ref<HTMLElement>()
let frame=0
const digits=computed(()=>Math.max(0,Math.min(6,props.decimals)))
const formatter=computed(()=>new Intl.NumberFormat(props.locale,{minimumFractionDigits:digits.value,maximumFractionDigits:digits.value}))
const format=(n:number)=>Number.isFinite(n)?formatter.value.format(n):'—'
const finish=()=>{cancelAnimationFrame(frame);frame=0;display.value=props.value;if(visualEl.value)visualEl.value.textContent=format(props.value)}
const onVisibility=()=>{if(document.hidden)finish()}
const target=computed(()=>format(props.value))
watch([()=>props.value,()=>props.duration,reduced],()=>{
 cancelAnimationFrame(frame);frame=0
 const safeDuration=Number.isFinite(props.duration)?Math.min(2000,props.duration):650
 if(reduced.value||document.hidden||!Number.isFinite(props.value)||!Number.isFinite(display.value)||safeDuration<=0){display.value=props.value;if(visualEl.value)visualEl.value.textContent=format(props.value);return}
 const start=display.value,end=props.value,time=performance.now()
 const tick=(now:number)=>{const p=Math.min(1,(now-time)/safeDuration);const next=start+(end-start)*(1-(1-p)**3);if(p<1){if(visualEl.value)visualEl.value.textContent=format(next);else display.value=next;frame=requestAnimationFrame(tick)}else{frame=0;display.value=end;if(visualEl.value)visualEl.value.textContent=format(end)}}
 frame=requestAnimationFrame(tick)
},{flush:'post'})
onMounted(()=>document.addEventListener('visibilitychange',onVisibility))
onUnmounted(()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',onVisibility)})
</script>
<template><span class="ui-number-ticker" role="img" :aria-label="`${label??''}${target}`"><span ref="visualEl" aria-hidden="true">{{format(display)}}</span></span></template>
