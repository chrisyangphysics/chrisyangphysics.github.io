// Axes depend on what the student holds fixed. Use the same model for markers and curves.
const WavePlot=(()=>{
 const options={
  area:[['area','S / m²'],['power','P / W'],['areaInv','1/S / m⁻²']],
  amplitude:[['amplitude','A / A₀'],['amplitudeSq','(A / A₀)²']],
  distance:[['distance','r / m'],['radiusInv','1/r² / m⁻²']],
  polarisation:[['axis','α / °'],['cosSq','cos² θ']]
 };
 function select(el,s){
  el.innerHTML=options[s.mode].map(([key,label])=>'<option value="'+key+'">I vs '+label+'</option>').join('');
 }
 function config(s,key,fmt){
  const last=s.filters?.length-1;
  const v=last?s.filters?.[last-1]:s.source;
  const incoming=s.levels?.[last];
  const y=values=>WaveModel.measure({...s,...values}).reading;
  const fixedP='P = '+s.power+' W', fixedA='I₀ = 10 W m⁻²';
  const fixedI=s.filters?'Iᵢₙ = '+fmt(incoming)+' W m⁻²':'';
  const label=options[s.mode].find(pair=>pair[0]===key)[1];
  // [limit, tick count, lowest plotted x, x accessor, y(x), fixed parameter]
  const values=()=>{
   switch(key){
    case 'area':return [4,4,.25,m=>m.area,x=>y({area:x}),fixedP];
    case 'areaInv':return [4,4,.25,m=>1/m.area,x=>s.power*x,fixedP];
    case 'power':return [100,4,1,m=>m.power,x=>x/s.area,'S = '+s.area+' m²'];
    case 'amplitude':return [3,3,0,m=>m.amplitude,x=>y({amplitude:x}),fixedA];
    case 'amplitudeSq':return [9,3,0,m=>m.amplitude**2,x=>10*x,fixedA];
    case 'distance':return [5,5,1,m=>m.distance,x=>y({distance:x}),fixedP];
    case 'radiusInv':return [1,4,.04,m=>1/m.distance**2,x=>s.power*x/(4*Math.PI),fixedP];
    case 'axis':return [180,4,0,m=>m.filters[last],x=>WaveModel.transmit(incoming,WaveModel.angle(x,v)),fixedI+' · P'+(last+1)];
    case 'cosSq':return [1,4,0,m=>WaveModel.transmit(1,m.angles[last]),x=>incoming*x,fixedI];
   }
  };
  function matches(m){
   if(m.mode!==s.mode)return false;
   if(s.filters)return s.intensity===m.intensity && s.source===m.source &&
    s.filters.length===m.filters.length && s.filters.slice(0,-1).every((a,i)=>a===m.filters[i]);
   return key==='power'?s.area===m.area:s.power===m.power;
  }
  const [max,n,min,getX,getY,fixed]=values();
  return {label,max,n,min,getX,getY,fixed,matches};
 }
 function draw(el,s,key,rows,fmt){
  const {label,max,n,min,getX,getY,fixed,matches}=config(s,key,fmt);
  const w=Math.max(240,Math.round(el.getBoundingClientRect().width));
  const h=w<460?207:222, left=s.filters&&s.levels.at(-2)<1?61:w<400?41:50,right=w-16,top=29,bottom=h-48;
  const maxY=(s.filters?s.levels[s.filters.length-1]:Math.max(getY(min),getY(max)))||s.intensity;
  const base=10**Math.floor(Math.log10(maxY)),ceiling=Math.ceil(maxY/base*2-1e-10)*base/2;
  const X=x=>left+(right-left)*x/max,Y=y=>bottom-(bottom-top)*y/ceiling;
  const line=(a,b,c,d,color='var(--line)',dash='')=>'<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+color+'" stroke-dasharray="'+dash+'"/>';
  const txt=(x,y,str,anchor='middle',color='var(--muted)',size=12)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="'+anchor+'" fill="'+color+'">'+str+'</text>';
  const glyph=n=>n&&n<.001?n.toExponential(1):+n.toPrecision(3);
  let content=txt(left,15,'I / W m⁻²','start','currentColor',13)+txt((left+right)/2,h-5,label,'middle','currentColor',13);
  const yticks=ceiling/base%2===0?4:2;
  for(let i=0;i<=yticks;i++){
   const val=ceiling*i/yticks,v=Y(val);
   content+=line(left,v,right,v)+txt(left-7,v+4,glyph(val),'end');
  }
  for(let i=0;i<=n;i++){
   const val=i*max/n,u=X(val);
   content+=line(u,top,u,bottom)+txt(u,bottom+18,+val.toPrecision(3));
  }
  let path='';
  for(let i=0;i<=180;i++){
   const x=min+(max-min)*i/180;
   path+=(i?'L':'M')+X(x).toFixed(2)+' '+Y(getY(x)).toFixed(2);
  }
  const a=X(getX(s)),b=Y(s.reading);
  content+='<path d="'+path+'V'+bottom+'H'+X(min)+'Z" fill="url(#areaShade)"/>'+
   '<path d="'+path+'" stroke="var(--accent)" fill="none" stroke-width="2.6" stroke-linejoin="round"/>';
  content+=line(a,top,a,bottom,'var(--rust)','4 4')+line(left,b,a,b,'var(--rust)','4 4');
  for(const row of rows.filter(matches)){
   content+='<circle cx="'+X(getX(row))+'" cy="'+Y(row.reading)+'" r="5.5" stroke="var(--accent)" stroke-width="2" fill="var(--surface)"/>';
  }
  content+='<circle cx="'+a+'" cy="'+b+'" r="9" fill="var(--rust)" opacity=".16"/><circle cx="'+a+'" cy="'+b+'" r="5" fill="var(--rust)" stroke="var(--surface)" stroke-width="1.5"/>';
  const str='('+fmt(getX(s))+', '+fmt(s.reading)+')';
  const tx=Math.min(w-9-str.length*3.8,Math.max(7+str.length*3.8,a)),ty=b<top+21?b+23:b-11;
  content+='<g stroke="var(--surface)" stroke-width="4" paint-order="stroke" font-weight="600">'+txt(tx,ty,str,'middle','var(--rust)',13)+'</g>';
  el.innerHTML='<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="I vs '+label+' · '+str+'"><defs><linearGradient id="areaShade" x2="0" y2="1"><stop stop-color="var(--accent)" stop-opacity=".16"/><stop offset="1" stop-color="var(--accent)" stop-opacity=".01"/></linearGradient></defs>'+content+'</svg>';
  document.getElementById('constant').textContent=fixed;
 }
 return {select,draw};
})();
