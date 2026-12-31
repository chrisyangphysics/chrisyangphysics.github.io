// Exact additive quotas across components. Rows sharing an ID count once.
function assembleComponents(rows,counts,marks,ratio=''){
 const keys=Object.keys(counts),caps=keys.map(k=>counts[k])
 const error=error=>({error})
 const total=caps.reduce((a,b)=>a+b,0)
 if(!total||!caps.every(n=>Number.isSafeInteger(n)&&n>=0))return error('请填写有效配额，合计至少 1 题')
 const bank=[...new Map(rows.map(q=>[q.id,q])).values()].filter(q=>keys.includes(String(q.paper)))
 const misses=keys.flatMap((k,i)=>{
  const n=caps[i]-bank.filter(q=>String(q.paper)===k).length
  return n>0?['P'+k+' 缺 '+n+' 题']:[]
 })
 if(misses.length)return error(misses.join('，'))
 let targets=[total]
 if(ratio){
  if(!/^\d+(?:[ :：,，]+\d+){4}$/.test(ratio))return error('请填写 D1 至 D5 的五项比例')
  const w=ratio.split(/[ :：,，]+/).map(Number),sum=w.reduce((a,b)=>a+b,0)
  if(!sum||!Number.isSafeInteger(sum*total))return error('难度比例无效')
  targets=w.map(x=>Math.floor(x*total/sum))
  const order=w.map((x,i)=>[i,x*total%sum]).sort((a,b)=>b[1]-a[1])
  for(let j=0,left=total-targets.reduce((a,b)=>a+b,0);j<left;j++)targets[order[j][0]]++
  for(const [i,t] of targets.entries()){
   const have=keys.reduce((s,k,l)=>s+Math.min(caps[l],bank.filter(q=>String(q.paper)===k&&q.difficulty==='D'+(i+1)).length),0)
   if(have<t)return error('配额下 D'+(i+1)+' 缺 '+(t-have)+' 题')
  }
 }
 for(let i=bank.length-1;i>0;i--){
  const j=Math.floor(Math.random()*(i+1))
  ;[bank[i],bank[j]]=[bank[j],bank[i]]
 }
 let states=new Map([['',{used:caps.map(()=>0),n:0,score:0}]])
 let end=0
 for(const [i,need] of targets.entries()){
  if(!need)continue
  end+=need
  for(const [ix,k] of keys.entries()){
   const options=bank.filter(q=>String(q.paper)===k&&(!ratio||q.difficulty==='D'+(i+1)))
   // Keep each attainable size and score within this component and difficulty.
   const bins=Array.from({length:Math.min(caps[ix],need,options.length)+1},()=>new Map())
   bins[0].set(0,[])
   for(const q of options){
    if(!Number.isSafeInteger(q.marks)||q.marks<=0)return error('分值待核')
    for(let j=bins.length-1;j>0;j--)for(const [v,path] of bins[j-1]){
     const next=marks?v+q.marks:0
     if(!bins[j].has(next))bins[j].set(next,path.concat(q))
    }
   }
   const next=new Map()
   for(const state of states.values()){
    const max=Math.min(bins.length-1,end-state.n,caps[ix]-state.used[ix])
    for(let j=0;j<=max;j++){
     const n=state.n+j
     if(ix===keys.length-1&&n!==end)continue
     const used=state.used.slice();used[ix]+=j
     if(caps[ix]-used[ix]>total-end)continue
     for(const [v,path] of bins[j]){
      const score=state.score+v,id=used.join(',')+'/'+score
      if(!next.has(id))next.set(id,{used,n,score,path,prev:state})
     }
    }
   }
   states=next
  }
 }
 if(!states.size)return error('题型与难度无法同时满足，请调整配额或比例')
 let best
 for(const x of states.values())if(!best||Math.abs(x.score-marks)<Math.abs(best.score-marks))best=x
 if(marks&&best.score!==marks)return error('最接近 '+best.score+' 分，'+(best.score>marks?'多 ':'少 ')+Math.abs(marks-best.score)+' 分')
 const paper=[]
 for(;best.prev;best=best.prev)paper.push(...best.path)
 return {paper}
}
if(typeof module!=='undefined')module.exports=assembleComponents
