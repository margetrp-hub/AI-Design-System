<script setup lang="ts">
import { computed, ref, watch, onMounted, onUnmounted } from 'vue'
import { useReducedMotion } from '../core/motion-preference'
const props=withDefaults(defineProps<{value:number;duration?:number;decimals?:number;locale?:string;label?:string}>(),{duration:650,decimals:0,locale:'zh-CN'})
const reduced=useReducedMotion(),display=ref(props.value)
let frame=0
const finish=()=>{cancelAnimationFrame(frame);frame=0;display.value=props.value}
const onVisibility=()=>{if(document.hidden)finish()}
const format=(n:number)=>Number.isFinite(n)?new Intl.NumberFormat(props.locale,{minimumFractionDigits:Math.max(0,Math.min(6,props.decimals)),maximumFractionDigits:Math.max(0,Math.min(6,props.decimals))}).format(n):'—'
const target=computed(()=>format(props.value))
watch([()=>props.value,()=>props.duration,reduced],()=>{
 cancelAnimationFrame(frame);frame=0
 const safeDuration=Number.isFinite(props.duration)?Math.min(2000,props.duration):650
 if(reduced.value||document.hidden||!Number.isFinite(props.value)||!Number.isFinite(display.value)||safeDuration<=0){display.value=props.value;return}
 const start=display.value,end=props.value,time=performance.now()
 const tick=(now:number)=>{const p=Math.min(1,(now-time)/safeDuration);display.value=start+(end-start)*(1-(1-p)**3);if(p<1)frame=requestAnimationFrame(tick);else frame=0}
 frame=requestAnimationFrame(tick)
},{flush:'post'})
onMounted(()=>document.addEventListener('visibilitychange',onVisibility))
onUnmounted(()=>{cancelAnimationFrame(frame);document.removeEventListener('visibilitychange',onVisibility)})
</script>
<template><span class="ui-number-ticker" role="img" :aria-label="`${label??''}${target}`"><span aria-hidden="true">{{format(display)}}</span></span></template>
