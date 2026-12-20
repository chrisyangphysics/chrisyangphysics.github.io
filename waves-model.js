// SI units throughout. Amplitude is measured relative to a reference wave.
const WaveModel=(()=>{
 const presets={
  area:{power:40,area:2}, amplitude:{amplitude:1}, distance:{power:40,distance:2},
  polarisation:{intensity:100,source:0,filters:[45]}
 };
 function setup(mode){
  const s={mode,...presets[mode]};
  if(s.filters)s.filters=s.filters.slice();
  return s;
 }
 function angle(a,b){
  const d=Math.abs(a-b)%180;
  return Math.min(d,180-d);
 }
 // The angle changes reference after every ideal polariser.
 function transmit(before,degrees){
  if(degrees===90)return 0;
  return before*Math.cos(degrees*Math.PI/180)**2;
 }
 function measure(s){
  if(s.mode==='polarisation'){
   const levels=[s.intensity],angles=[];
   let direction=s.source;
   for(const axis of s.filters){
    const delta=angle(direction,axis);
    angles.push(delta);
    levels.push(transmit(levels[levels.length-1],delta));
    direction=axis;
   }
   return {...s,angles,levels,reading:levels[levels.length-1]};
  }
  const area=s.mode==='distance'?4*Math.PI*s.distance**2:s.area;
  const intensity=s.mode==='amplitude'?10*s.amplitude**2:s.power/area;
  return {...s,area,intensity,reading:intensity};
 }
 return {setup,measure,transmit,angle};
})();
if(typeof module!=='undefined')module.exports=WaveModel;
