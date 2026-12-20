// Only play samples covered by recently submitted animation poses.
// A stalled graphics thread cannot leave the narration running independently.
class ReelClock extends AudioWorkletProcessor {
 constructor(){
  super();this.pos=0;this.speed=1;this.running=false;this.limit=0;this.serial=0;this.last=0;
  this.port.onmessage=({data:m})=>{
   if(m.samples)this.samples=m.samples;
   if(m.seek!==undefined){this.pos=m.seek*sampleRate;this.serial=m.serial}
   if(m.limit!==undefined)this.limit=m.limit*sampleRate;
   if(m.speed!==undefined)this.speed=m.speed;
   if(m.running!==undefined)this.running=m.running;
  };
 }
 process(_,outputs){
  if(!this.running||!this.samples)return true;
  const out=outputs[0][0],a=this.samples;
  for(let i=0;i<out.length&&this.pos<this.limit&&this.pos<a.length;i++){
   const k=Math.floor(this.pos),u=this.pos-k;
   out[i]=(a[k]+u*((a[k+1]??0)-a[k]))*Math.min(1,(this.limit-this.pos)/96);
   this.pos+=this.speed;
  }
  const end=this.pos>=a.length;
  if(end||currentFrame-this.last>=sampleRate/160){
   this.last=currentFrame;
   this.port.postMessage({time:this.pos/sampleRate,serial:this.serial,end});
  }
  if(end)this.running=false;
  return true
 }
}
registerProcessor('reel-clock',ReelClock);
