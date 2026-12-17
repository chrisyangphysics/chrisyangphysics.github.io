/* Ionic bonding. Both activities use the same electron inventories.
   Codes X and D identify the source atom, never the charge of an electron. */
window.Bond.register('ionic', ({stage,controls,note,bi,choose,caption,onFrame,scratch})=>{
  const salts=[
    ['NaCl','Na',[2,8,1],'Cl',[2,8,7]],
    ['MgCl₂','Mg',[2,8,2],'Cl',[2,8,7]],
    ['KCl','K',[2,8,8,1],'Cl',[2,8,7]],
    ['MgO','Mg',[2,8,2],'O',[2,6]],
    ['Al₂O₃','Al',[2,8,3],'O',[2,6]]
  ];
  const metal='#ffc184',nonmetal='#74f0de',white='#f6fbff';
  const charge=n=>(Math.abs(n)>1?Math.abs(n):'')+(n>0?'+':n<0?'−':'');
  const config=a=>a.join(',');
  const sub=i=>i===1?'':i;
  const add=(parent,cls,html='')=>{
    const node=document.createElement('div');
    node.className=cls;node.innerHTML=html;parent.append(node);return node;
  };
  const button=(parent,label,fn,css='')=>{
    const btn=document.createElement('button');
    btn.type='button';btn.className=css;btn.innerHTML=label;btn.onclick=fn;
    parent.append(btn);return btn;
  };
  const svg=(w,h,content,label)=>'<svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+label+'">'+content+'</svg>';
  const text=(x,y,s,size,color=white)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" font-weight="600" fill="'+color+'" text-anchor="middle">'+s+'</text>';
  const line=(d,c,w)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
  const circle=(x,y,r,fill,c='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+c+'" stroke-width="'+w+'"/>';
  function mark([x,y],type,r){
    if(type==='X')return line('M'+(x-r)+' '+(y-r)+'l'+2*r+' '+2*r+'m0 -'+2*r+'l-'+2*r+' '+2*r,metal,.58*r);
    return type==='D'?circle(x,y,r*1.1,nonmetal):circle(x,y,r,'#0e2d42','#aac5d9',1.4);
  }
  function brackets(x,y,r,enabled,q,size){
    let s='';
    if(enabled)for(const d of [-1,1])s+=line('M'+(x+d*(r-10))+' '+(y-r)+'h'+d*10+'v'+2*r+'h'+(-d*10),white,2.6);
    if(q)s+=text(x+r+size*.74,y-r+size*.52,charge(q),size,q>0?metal:nonmetal);
    return s;
  }
  function salt(id){
    const [formula,cation,a,anion,b]=salts[id],loss=a.at(-1),gain=8-b.at(-1);
    const total=loss===gain?loss:loss*gain;
    const ions=[];
    for(const m of [true,false]){
      const sym=m?cation:anion, start=m?a:b, q=m?loss:-gain;
      const end=m?a.slice(0,-1):[...b.slice(0,-1),8];
      const amount=total/Math.abs(q);
      for(let j=0;j<amount;j++)ions.push({sym,m,start,end,q,amount,j,
        label:sym+(amount===1?'':' '+(j+1)),offset:j*Math.abs(q)});
    }
    return {formula,ions,total};
  }
  const options=salts.map(([formula],i)=>[i,formula,'']);
  const point=(x,y,r,angle)=>[x+r*Math.cos(angle),y+r*Math.sin(angle)];
  const pi=Math.PI;
  // Leave one vacancy on each of two different sides for the oxygen atom.
  const octet=[pi-.25,1.5*pi-.25,pi+.25,1.5*pi+.25,-.25,.25,.5*pi-.25,.5*pi+.25];

  function demo(){
    let id=scratch.formula||0,all=true,t=0,running=false,previous='';
    const picture=add(stage,'ion-formula');
    choose(controls,'Formula unit','化学式',options,id,v=>{scratch.formula=id=v;stop(0)});
    choose(controls,'Electron shells','电子层',[[true,'All shells','全部电子层'],[false,'Outer only','最外层']],all,v=>{all=v;draw()});
    const track=add(controls,'ion-demo-input','<label><span class="readline"><span>'+bi('Electron transfer','电子转移')+'</span><output></output></span><input type="range" min="0" max="600" step="1" value="0"></label>');
    const slider=track.querySelector('input'),output=track.querySelector('output');
    const actions=add(controls,'actions');
    const start=button(actions,bi('Atoms','原子'),()=>stop(0));
    const play=button(actions,'',()=>{
      if(running){stop(t);return}
      if(t>=1)t=0;
      running=true;onFrame(tick);draw();
    },'action');
    const end=button(actions,bi('Ions','离子'),()=>stop(1));
    const legend=add(controls,'ion-legend');
    const meter=add(controls,'meter block');
    slider.oninput=()=>stop(Number(slider.value)/600);
    function stop(value){
      running=false;t=value;onFrame(null);draw();
    }
    function tick(dt){
      t=Math.min(1,t+dt/(.8+1.15*salt(id).total));
      if(t===1){stop(1);return}
      draw();
    }
    function draw(){
      const {formula,ions,total}=salt(id),cols=[ions[0],ions.at(-1)];
      const p=t*total,departed=Math.ceil(p-1e-8),arrived=Math.floor(p+1e-8);
      const rows=Math.max(...cols.map(el=>el.amount));
      const pitch=rows===3?216:262,h=rows===1?365:rows*pitch+40;
      let s='',source,target;
      for(const atom of ions){
        const {m,start:neutral,q,amount,j,offset,sym}=atom;
        const x=m?144:466,y=h/2+(j-(amount-1)/2)*pitch-14;
        const change=Math.min(Math.abs(q),Math.max(0,(m?departed:arrived)-offset));
        const current=neutral.slice();
        current[current.length-1]+=m?-change:change;
        if(current.at(-1)===0)current.pop();
        const hasValence=current.length===neutral.length;
        const color=m?metal:nonmetal;
        const radius=i=>all?(rows===3?31+24*i:33+27*i):(rows===3?76:rows===2?86:100);
        const outer=radius(current.length-1),size=rows===3?21:23;
        const atomPoint=i=>point(x,y,radius(neutral.length-1),m?(i-(q-1)/2)*.83:octet[i]);
        if(departed!==arrived&&arrived>=offset&&arrived<offset+Math.abs(q)){
          if(m)source=atomPoint(arrived-offset);else target=atomPoint(arrived-offset);
        }
        for(let i=0;i<current.length;i++){
          if(!all&&i!==current.length-1)continue;
          const r=radius(i),dot=all?(rows===3?4.15:4.8):6.1;
          s+=circle(x,y,r,'none',m?'#c4936d':'#59b7b4',1.55);
          if(hasValence&&i===current.length-1){
            for(let k=m?change:0;k<(m?q:8);k++){
              if(!m&&k<Math.abs(q)&&k>=change)continue;
              s+=mark(atomPoint(k),m||k<Math.abs(q)?'X':'D',dot);
            }
          }else{
            const angles=i===0?[pi/2,-pi/2]:octet;
            angles.forEach(a=>s+=mark(point(x,y,r,a),m?'X':'D',dot));
          }
        }
        s+=text(x,y+(all?8:11),sym,all?24:34,color);
        s+=brackets(x,y,outer+14,change>0,m?change:-change,size+3);
        s+=text(x,y+(rows===3?115:rows===2?138:157),config(current),size+1,color);
      }
      if(source&&target){
        const f=p-arrived,v=f*f*(3-2*f),[x,y]=source,[X,Y]=target;
        const tx=x+(X-x)*v,ty=y+(Y-y)*v-40*Math.sin(pi*v);
        s+=circle(tx,ty,17,'#ffc18440',metal,1.5)+mark([tx,ty],'X',7);
      }else if(rows===1){
        s+=text(310,h/2-4,t===0?'→':'⋯',33,'#b9d3e6');
      }
      picture.innerHTML=svg(640,h,s,formula+' · '+arrived+' / '+total+' electrons transferred');
      slider.value=Math.round(t*600);
      const key=[id,all,arrived,departed,running].join(':');
      if(previous===key)return;
      previous=key;
      output.textContent=arrived+' / '+total+' e⁻';
      start.setAttribute('aria-pressed',String(t===0));end.setAttribute('aria-pressed',String(t===1));
      play.innerHTML=running?bi('Pause','暂停'):t===1?bi('Replay','重播'):t>0?bi('Continue','继续'):bi('Transfer','转移电子');
      legend.innerHTML='<span class="ion-cross">× '+bi('From','来自')+' '+cols[0].sym+'</span><span class="ion-dot">● '+bi('From','来自')+' '+cols[1].sym+'</span>';
      meter.innerHTML='<b class="bond-mark">'+formula+'</b>'+cols.map(el=>'<div>'+sub(el.amount)+' '+el.sym+' &nbsp; '+config(el.start)+' → '+config(el.end)+' &nbsp; '+el.sym+'<sup>'+charge(el.q)+'</sup></div>').join('')+
        '<div>'+bi('Final charge','最终总电荷')+' &nbsp; +'+total+' − '+total+' = 0</div>';
      caption(all?'All occupied shells. Numbers show the current electron arrangement.':'Only the outermost occupied shell is drawn. Numbers include inner shells.',
        all?'显示全部已占据的电子层，下方数字随电子转移更新。':'只画最外层。下方数字仍含内层电子。');
      note('Electrostatic attraction','静电吸引',
        'Oppositely charged ions attract. Higher charges and shorter distances strengthen the attraction. Compare Mg²⁺ and Na⁺, or Na⁺ and the larger K⁺, next to Cl⁻.',
        '离子键是阴阳离子间的静电吸引。电荷量越大、间距越小，吸引越强。与 Cl⁻ 配对时，Mg²⁺ 比 Na⁺ 吸引更强，Na⁺ 又强于半径更大的 K⁺。');
    }
    draw();
  }

  function practice(){
    // A separate slot inventory for each individual ion. No trial leaves the page.
    const blank=()=>({rings:[],bracket:false,q:0});
    let id=0,current=0,brush='X';
    const attempts=scratch.attempts??=salts.map((_,i)=>({drawings:salt(i).ions.map(blank),checked:false}));
    const task=()=>attempts[id],drawing=()=>task().drawings[current];
    const counts=d=>d.rings.map(row=>row.filter(Boolean).length);
    const question=add(stage,'ion-title');
    const tray=add(stage,'ion-tray');
    const board=add(stage,'ion-board');
    const brushes=add(stage,'ion-brushes');
    const buttons={
      X:button(brushes,'',()=>paint('X')),
      D:button(brushes,'',()=>paint('D')),
      clear:button(brushes,bi('Erase','擦除'),()=>paint('clear'))
    };
    const toolbar=add(stage,'ion-toolbar');
    const minus=button(toolbar,bi('− Shell','减层'),()=>{drawing().rings.pop();edit()});
    const plus=button(toolbar,bi('+ Shell','加层'),addRing);
    const bracketsBtn=button(toolbar,'[ ] '+bi('Brackets','括号'),()=>{drawing().bracket=!drawing().bracket;edit()});
    const chargeBox=document.createElement('label');
    chargeBox.innerHTML=bi('Charge','电荷')+' <select>'+[-3,-2,-1,0,1,2,3].map(n=>'<option value="'+n+'">'+(charge(n)||'0')+'</option>').join('')+'</select>';
    toolbar.append(chargeBox);
    const select=chargeBox.querySelector('select');
    select.onchange=()=>{drawing().q=Number(select.value);edit()};
    const tools=add(stage,'ion-toolbar');
    const copy=button(tools,bi('Copy to matching ions','复制到同种离子'),()=>{
      const {ions}=salt(id);
      ions.forEach((a,j)=>{
        if(j!==current&&a.sym===ions[current].sym)task().drawings[j]={...drawing(),rings:drawing().rings.map(row=>row.slice())};
      });
      edit();
    });
    button(tools,bi('Clear ion','清空该离子'),()=>{task().drawings[current]=blank();edit()});
    caption('Add shells, then place × or ● on the empty sites. Tap again to remove.',
      '先添加电子层，选叉或点后，点击空位放置电子。再次点击即可移除。');
    const pick=choose(controls,'Practice set','自主练习',options,id,v=>open(v));
    const prompt=add(controls,'meter block');
    const actions=add(controls,'actions');
    button(actions,bi('Check','批改'),()=>{task().checked=true;renderScore()},'action');
    button(actions,bi('Retry','重做'),()=>{
      attempts[id]={drawings:salt(id).ions.map(blank),checked:false};open(id);
    });
    const next=button(actions,'',()=>open((id+1)%salts.length));
    const feedback=add(controls,'ion-assess');
    feedback.setAttribute('aria-live','polite');
    note('Marking guide','评分规则',
      'Draw all occupied shells of each ion. Each ion earns one mark each for shells, electron counts by shell, electron sources, brackets and charge. The positions of electrons on a shell may vary.',
      '画出每个离子的全部已占据电子层。按电子层数、逐层电子数、点叉来源、方括号和电荷各计一分。同一层内的电子位置可不同。');

    function addRing(){
      const d=drawing();
      if(d.rings.length>=4)return;
      d.rings.push(Array(d.rings.length?8:2).fill(''));edit();
    }
    function paint(value){
      brush=value;
      Object.entries(buttons).forEach(([key,b])=>b.setAttribute('aria-pressed',String(brush===key)));
    }
    function open(value){
      scratch.formula=id=value;current=0;
      const {formula,ions}=salt(id);
      pick(id);paint('X');
      next.innerHTML=id===salts.length-1?bi('First','首题'):bi('Next','下一题');
      prompt.innerHTML='<b class="bond-mark">'+formula+'</b>'+bi('Build each ion. Neutral atoms','逐个构建离子。原子排布')+
        [ions[0],ions.at(-1)].map(a=>'<div>'+a.sym+' &nbsp; '+config(a.start)+'</div>').join('');
      buttons.X.innerHTML='<i style="color:'+metal+'">×</i> '+ions[0].sym;
      buttons.D.innerHTML='<i style="color:'+nonmetal+'">●</i> '+ions.at(-1).sym;
      refresh();renderScore();
    }
    function edit(){
      if(task().checked){task().checked=false;renderScore()}
      refresh();
    }
    function graphic(a,d,interactive){
      const slots=[],radii=[45,74,104,134];
      const idle=!interactive&&!d.rings.length&&!d.bracket&&!d.q;
      let body=text(180,idle?214:189,a.sym,idle?94:27,a.m?metal:nonmetal);
      if(idle)body+=circle(180,180,129,'none','#ffffff42',4);
      d.rings.forEach((ring,i)=>{
        const r=radii[i];
        body+=circle(180,180,r,'none',a.m?'#d6a87a':'#69c9c6',1.6);
        ring.forEach((v,j)=>{
          const pt=point(180,180,r,i===0?(j?pi/2:-pi/2):(j+.5)*pi/4);
          if(v||interactive)body+=mark(pt,v,interactive?7:9);
          slots.push({i,j,pt,v});
        });
      });
      const bracketR=d.rings.length?radii[d.rings.length-1]+13:36;
      body+=brackets(180,180,bracketR,d.bracket,d.q,18);
      const view=interactive||idle?180:Math.max(97,bracketR+36);
      const image=svg(360,360,body,a.label+' · '+(config(counts(d))||'0')+' e⁻ '+charge(d.q));
      return {image:image.replace('0 0 360 360',[180-view,180-view,view*2,view*2].join(' ')),slots};
    }
    function refresh(){
      const {formula,ions}=salt(id),a=ions[current],d=drawing();
      const focus=document.activeElement;
      const oldSlot=board.contains(focus)?focus.dataset.slot:null;
      const oldTab=tray.contains(focus)?current:null;
      question.innerHTML='<b>'+formula+'　'+(id+1)+' / '+salts.length+'</b><span>'+a.label+'　'+(config(counts(d))||'0')+' e⁻</span>';
      tray.replaceChildren();
      ions.forEach((ion,k)=>{
        const tab=button(tray,graphic(ion,task().drawings[k],false).image+'<span>'+ion.label+'</span>',()=>{current=k;refresh()});
        tab.setAttribute('aria-pressed',String(k===current));
        if(oldTab===k)tab.focus({preventScroll:true});
      });
      const {image,slots}=graphic(a,d,true);
      board.innerHTML=image;
      if(!slots.length){
        add(board,'ion-first-tip block',bi('Add a shell, then tap the sites.','先加电子层，再点空位放电子。'));
        button(board,bi('+ First shell','添加第一层'),addRing,'ion-start');
      }
      slots.forEach(({i,j,pt:[x,y],v},k)=>{
        const slot=button(board,'',()=>{
          d.rings[i][j]=brush==='clear'||brush===v?'':brush;edit();
        },'ion-slot');
        slot.style.left=x/3.6+'%';slot.style.top=y/3.6+'%';
        slot.dataset.slot=String(k);
        slot.setAttribute('aria-label',a.label+' · shell '+(i+1)+' · site '+(j+1)+' · '+(v==='X'?'cross':v==='D'?'dot':'empty'));
        if(oldSlot===String(k))slot.focus({preventScroll:true});
      });
      minus.disabled=!d.rings.length;plus.disabled=d.rings.length>=4;
      bracketsBtn.setAttribute('aria-pressed',String(d.bracket));select.value=d.q;
      copy.hidden=a.amount===1;
    }
    function check(a,d){
      const size=d.rings.length===a.end.length;
      const numbers=size&&counts(d).every((c,k)=>c===a.end[k]);
      const origins=numbers&&d.rings.every((row,k)=>{
        const wanted=a.m?a.end[k]:k===a.end.length-1?-a.q:0;
        return row.filter(v=>v==='X').length===wanted;
      });
      const checks=[size,numbers,origins,d.bracket,d.q===a.q];
      const score=checks.filter(Boolean).length;
      const hints=[];
      if(!size)hints.push(bi(d.rings.length<a.end.length?'Add a shell.':'Remove the empty outer level.',d.rings.length<a.end.length?'电子层不足。':'离子不保留多余的外层。'));
      else if(!numbers){
        const k=counts(d).findIndex((n,i)=>n!==a.end[i]);
        hints.push(bi('Shell '+(k+1)+' needs '+a.end[k]+' electrons.','第 '+(k+1)+' 层应有 '+a.end[k]+' 个电子。'));
      }else if(!origins)hints.push(a.m?bi('The remaining metal electrons are all crosses.','金属离子保留的电子全部用叉。'):
        bi('Use '+(-a.q)+' × on the outer shell only. The others are dots.','仅在最外层放 '+(-a.q)+' 个叉，其余电子用点。'));
      if(!d.bracket)hints.push(bi('Enclose this ion in square brackets.','加上方括号。'));
      if(d.q!==a.q)hints.push(bi(a.m?'Losing electrons makes a positive ion.':'Gaining electrons makes a negative ion.',
        a.m?'失去电子带正电，核对失去的个数。':'得到电子带负电，核对得到的个数。'));
      return {score,checks,hints};
    }
    function renderScore(){
      feedback.replaceChildren();
      const {ions}=salt(id);
      const scores=ions.map((a,j)=>check(a,task().drawings[j]));
      const marks=scores.reduce((sum,s)=>sum+s.score,0),maximum=ions.length*5;
      const done=attempts.filter(t=>t.checked).length;
      const progress=add(feedback,'ion-progress');
      progress.innerHTML='<span>'+bi('Checked','已批改')+' '+done+' / '+salts.length+'</span>';
      if(!task().checked)return;
      progress.innerHTML+='<strong>'+marks+' / '+maximum+' '+(marks===maximum?'✓':'')+'</strong>';
      const names=[['Shells','层数'],['Counts','电子数'],['Sources','来源'],['[ ]',''],['Charge','电荷']];
      scores.forEach(({score,checks,hints},i)=>{
        const box=add(feedback,'ion-result');
        const row=button(box,'<strong>'+ions[i].label+'</strong><span>'+score+' / 5 '+(score===5?'✓':'↗')+'</span>',()=>{
          current=i;refresh();stage.scrollIntoView({block:'center'});
        });
        row.dataset.pass=score===5?'yes':'no';
        const list=document.createElement('small');
        list.innerHTML=checks.map((pass,k)=>(pass?'✓ ':'✗ ')+bi(...names[k])).join(' · ');
        box.append(list);
        if(hints.length)add(box,'block',hints.join('<br>'));
      });
      if(marks===maximum)add(feedback,'meter block',bi('All ions complete. Total charge is zero.','离子图全部正确，总电荷为零。'));
      if(done===salts.length){
        const all=saltId=>salt(saltId).ions.map((ion,j)=>check(ion,attempts[saltId].drawings[j]).score);
        const marks=attempts.flatMap((_,i)=>all(i));
        add(feedback,'meter','<strong>'+bi('Set total','本组总分')+' '+marks.reduce((s,n)=>s+n,0)+' / '+(5*marks.length)+'</strong>');
      }
    }
    open(scratch.formula||0);
  }
  if(location.hash==='#ionic-practice')practice();
  else demo();
});
