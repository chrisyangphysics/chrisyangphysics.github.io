/* Independent lab views share one navigation, clock and language preference. */
window.Bond=(()=>{
  'use strict';
  const experiments=[
    ['ionic','Ions','离子键','Electron transfer','离子键与电子转移','NaCl lattice · Brittle fracture','氯化钠晶格与脆裂','index.html#labs-chemistry-nacl'],
    ['current','Conduction','导电','Mobile ions','离子导电','Water as a solvent','水与溶解性','chemistry.html#water'],
    ['naming','Formulae','化学式','Names & charges','离子命名与电荷平衡','Electron transfer','电子转移','#ionic'],
    ['metal','Metals','金属键','Metallic bonding','金属键与离域电子','Compare ionic conduction','对比离子导电','#current'],
    ['pairs','Sharing','共价键','Shared pairs','共价键与配位键','Bond polarity','键的极性','chemistry.html#shape'],
    ['networks','Structures','共价结构','Covalent structures','巨型共价结构与简单分子','Intermolecular forces','分子间作用力','chemistry.html#imf'],
    ['shapes','VSEPR','分子形状','Molecular shapes','电子域与分子形状','Molecular polarity','分子极性','chemistry.html#shape']
  ];
  const get=id=>document.getElementById(id),root=document.documentElement;
  const bi=(en,zh)=>en+(zh?' <span class="cn" lang="zh">'+zh+'</span>':'');
  const stage=get('stage'),controls=get('controls'),scenes=new Map();
  function choose(parent,en,zh,options,value,change){
    const el=document.createElement('div');
    el.innerHTML='<div class="bond-label">'+bi(en,zh)+'</div><div class="bond-opts" role="group" aria-label="'+en+'"></div>';
    const buttons=el.lastElementChild;
    const set=v=>[...buttons.children].forEach((b,i)=>b.setAttribute('aria-pressed',options[i][0]===v));
    options.forEach(([val,a,b])=>{
      const button=document.createElement('button');
      button.type='button';button.innerHTML=bi(a,b);
      button.onclick=()=>{set(val);change(val)};
      buttons.append(button);
    });
    set(value);parent.append(el);return set;
  }
  const note=(en,zh,a,b)=>get('notes').innerHTML='<strong>'+bi(en,zh)+'</strong><p>'+bi(a,b)+'</p>';
  const caption=(en,zh)=>get('caption').innerHTML=bi(en,zh);
  let frame,dispose,setNav,request=0,then=0,paused=quietMotion.matches;
  const play=get('playback'),scratch={};
  function tick(time){
    request=0;
    if((paused&&stage.dataset.scene!=='ionic')||document.hidden||!frame)return;
    const dt=then?Math.min(.06,(time-then)/1000):0;
    then=time;frame(dt);
    if(frame&&(!paused||stage.dataset.scene==='ionic')&&!request)request=requestAnimationFrame(tick);
  }
  function schedule(){
    cancelAnimationFrame(request);request=0;then=0;
    play.hidden=!frame||stage.dataset.scene==='ionic';
    play.innerHTML=paused?'▷ '+bi('Play','播放'):'Ⅱ '+bi('Pause','暂停');
    if(frame&&(!paused||stage.dataset.scene==='ionic')&&!document.hidden)request=requestAnimationFrame(tick);
  }
  function prefs(){
    get('lang').setAttribute('aria-checked',!root.classList.contains('en'));
    get('theme').innerHTML=themeIcon();
    get('theme').setAttribute('aria-label',root.classList.contains('dark')?'Light theme':'Dark theme');
  }
  function setPref(key,val){try{localStorage.setItem('caie.9702.22.'+key,val)}catch{}prefs()}
  function mount(){
    const practice=location.hash==='#ionic-practice';
    const idx=practice?0:Math.max(0,experiments.findIndex(c=>c[0]===location.hash.slice(1)));
    const [slug,a,,title,zh,enLink,zhLink,url]=experiments[idx];
    if(typeof dispose==='function')dispose();
    if(stage.dataset.scene!==slug)paused=quietMotion.matches;
    frame=null;dispose=null;schedule();
    stage.dataset.scene=slug;stage.replaceChildren();controls.replaceChildren();
    get('notes').replaceChildren();get('caption').replaceChildren();
    setNav('chemistry',practice?'ionic-practice':slug);
    const name=practice?'Draw ionic diagrams':title;
    document.title=name+' · Chemistry · Chris’s Utopia';
    get('reset').hidden=practice;
    get('plate').textContent=practice?'Ions / Practice':'Bonding / '+a;
    get('experiment').innerHTML=bi(name,practice?'离子点叉图练习':zh);
    const companion=get('companion');
    companion.hidden=!['ionic','naming'].includes(slug);
    if(!companion.hidden){
      companion.href=practice?'#ionic':slug==='ionic'?'#ionic-practice':'naming.html';
      companion.innerHTML=(practice?bi('Back to demo','返回演示'):slug==='ionic'?bi('Draw your own','绘图练习'):bi('Naming practice','命名练习'))+' <span aria-hidden="true">→</span>';
    }
    get('related').innerHTML='<span>'+bi('Explore further','相关实验')+'</span><a href="'+url+'">'+bi(enLink,zhLink)+' ↗</a>';
    for(const [id,dir] of [['back',-1],['next',1]]){
      const row=experiments[idx+dir],link=get(id);
      link.href=row?'#'+row[0]:'index.html#labs-chemistry';
      link.innerHTML=(dir<0?'← ':'')+(row?bi(row[1],row[2]):bi('Labs','实验室'))+(dir>0?' →':'');
    }
    get('progress').textContent=practice?'':(idx+1)+' / '+experiments.length;
    dispose=scenes.get(slug)({stage,controls,scratch,note,caption,bi,choose,onFrame:fn=>{frame=fn;schedule()}});
  }
  function start(){
    setNav=mountChemLabs('bonding.html');
    document.querySelector('.skip').onclick=e=>{e.preventDefault();get('lesson').focus()};
    get('lang').onclick=()=>setPref('zh',root.classList.toggle('en')?'0':'1');
    get('theme').onclick=()=>setPref('theme',root.classList.toggle('dark')?'dark':'light');
    get('reset').onclick=()=>{
      if(stage.dataset.scene==='ionic')scratch.formula=0;
      mount();
    };
    play.onclick=()=>{paused=!paused;schedule()};
    quietMotion.addEventListener('change',()=>{paused=quietMotion.matches;schedule()});
    document.addEventListener('visibilitychange',schedule);
    window.addEventListener('hashchange',()=>{mount();window.scrollTo(0,0)});
    prefs();mount();
  }
  return {register:(id,create)=>scenes.set(id,create),start};
})();

(()=>{
  'use strict';
  const coral='#ffc285',aqua='#76efdd',ice='#aadeff',white='#f5fbff';
  const text=(x,y,s,size=22,c=white,wt=500)=>'<text x="'+x+'" y="'+y+'" font-size="'+size+'" text-anchor="middle" fill="'+c+'" font-weight="'+wt+'">'+s+'</text>';
  const path=(d,c,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
  const svg=(s,label,height=402)=>'<svg viewBox="0 0 640 '+height+'" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>';
  const q=n=>n===0?'':(['','','²','³'][Math.abs(n)]+(n>0?'⁺':'⁻'));
  const sub=n=>n>1?'₀₁₂₃₄₅₆₇₈₉'[n]:'';
  const add=(p,css,s='')=>{const box=document.createElement('div');box.className=css;box.innerHTML=s;p.append(box);return box};
  const range=(parent,bi,en,zh,max,value)=>{
    const el=add(parent,'','<label><span class="readline"><span>'+bi(en,zh)+'</span><output></output></span><input type="range" min="0" max="'+max+'" value="'+value+'"></label>');
    return [el.querySelector('input'),el.querySelector('output')];
  };
  // Positions are a projection through a small periodic sample of bulk material.
  // Mean thermal velocity is removed before adding drift. Speeds are illustrative.
  function particles(metal,{stage,controls,note,bi,choose,caption,onFrame}){
    const canvas=document.createElement('canvas');
    stage.append(canvas);
    canvas.width=1280;canvas.height=860;canvas.style.width='100%';canvas.style.height='auto';
    canvas.setAttribute('role','img');
    const c=canvas.getContext('2d');c.scale(2,2);
    let material='Na',phase='solid',field=1,slip=0,t=0;
    const data={K:[1,26],Na:[1,24],Mg:[2,22],Al:[3,21]};
    const L=58,W=524,Y=87,H=262;
    const wrap=x=>L+((x-L)%W+W)%W;
    if(metal)choose(controls,'Metal','金属',Object.keys(data).map(m=>[m,m,'']),material,m=>{material=m;seed();refresh()});
    const phases=[['solid','Solid','固态'],['melt','Molten','熔融']];
    if(!metal)phases.push(['aq','Aqueous','水溶液']);
    choose(controls,'State','物态',phases,phase,v=>{phase=v;seed();refresh()});
    choose(controls,'Electric field','电场',[[0,'Off','断电'],[1,'On','通电'],[-1,'Reverse','反接']],field,v=>{
      field=v;
      for(const e of electrons)e.trail=[];
      refresh();
    });
    let slider,output;
    if(metal){
      [slider,output]=range(controls,bi,'Slide the upper layers','推动上层金属离子',100,0);
      slider.oninput=()=>{slip=+slider.value/100;output.textContent=slider.value+'%';draw()};
    }
    const meter=add(controls,'meter block');
    meter.setAttribute('aria-live','polite');
    const ions=[],electrons=[];
    function particle(x,y){
      const a=Math.random()*Math.PI*2;
      return {x,y,a,turn:Math.random()*.3,speed:.75+Math.random()*.5,trail:[]};
    }
    function seed(){
      ions.length=0;electrons.length=0;
      const solid=phase==='solid',cols=solid?8:6,rows=solid?4:phase==='aq'?3:4;
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const jitter=()=>solid?0:(Math.random()-.5)*20;
        const x=L+(i+.5)*W/cols+jitter(),y=Y+(j+.5)*H/rows+jitter();
        ions.push({...particle(x,y),x0:x,y0:y,row:j,pos:metal||(i+j)%2===0});
      }
      if(metal)for(let i=0;i<ions.length*data[material][0];i++){
        electrons.push(particle(L+Math.random()*W,Y+Math.random()*H));
      }
    }
    function move(group,dt,speed,drift,free){
      let ux=0,uy=0;
      for(const p of group){
        p.turn-=dt;
        if(p.turn<=0){p.a=Math.random()*Math.PI*2;p.turn=.10+Math.random()*(free ? .28 : .8)}
        p.vx=Math.cos(p.a)*speed*p.speed;
        p.vy=Math.sin(p.a)*speed*p.speed;
        ux+=p.vx;uy+=p.vy;
      }
      ux/=group.length;uy/=group.length;
      for(const p of group){
        const sign=free||!p.pos?-1:1;
        const x=p.x+(p.vx-ux+sign*drift*field)*dt;
        const margin=free?7:24;
        const y=p.y+(p.vy-uy)*dt,lo=Y+margin,hi=Y+H-margin;
        if(y>hi||y<lo)p.a=-p.a;
        if(free){
          if(x<L||x>L+W)p.trail=[];
          else{
            p.trail.push([p.x,p.y,t]);
            while(p.trail.length&&t-p.trail[0][2]>.24)p.trail.shift();
          }
        }
        p.x=wrap(x);p.y=Math.min(hi,Math.max(lo,y));
      }
    }
    // Keep neighbouring ion labels legible as mobile ions pass one another.
    function separate(){
      for(let pass=0;pass<3;pass++)for(let i=1;i<ions.length;i++)for(let k=0;k<i;k++){
        const a=ions[i],b=ions[k];
        let dx=a.x-b.x;dx-=Math.round(dx/W)*W;
        const dy=a.y-b.y,len=Math.hypot(dx,dy)||.001;
        if(len>49)continue;
        const f=(49-len)/len*.5;
        a.x=wrap(a.x+dx*f);b.x=wrap(b.x-dx*f);
        a.y=Math.max(Y+24,Math.min(Y+H-24,a.y+dy*f));
        b.y=Math.max(Y+24,Math.min(Y+H-24,b.y-dy*f));
      }
    }
    function advance(dt){
      t+=dt;
      if(phase!=='solid'){
        move(ions,dt,metal?30:35,metal?0:56,false);
        separate();
      }
      if(metal)move(electrons,dt,103,79,true);
      draw();
    }
    function label(s,x,y,size,color=white,weight=600){
      c.fillStyle=color;c.font=weight+' '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
    }
    function ball(x,y,r,fill){
      c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=fill;c.fill();
    }
    function disc(x,y,r,warm,s){
      const g=c.createRadialGradient(x-r*.34,y-r*.42,r*.08,x,y,r);
      (warm?['#ffe3ab','#ffa867','#bc533e']:['#b3fff5','#55cdbc','#148b96']).forEach((v,i)=>g.addColorStop(i*.5,v));
      ball(x,y,r,g);
      label(s,x,y+1,Math.min(r*.98,22),'#071b2b',700);
    }
    function arrow(x,y,dx,col){
      const a=x-dx/2,b=x+dx/2;
      c.beginPath();c.moveTo(a,y);c.lineTo(b,y);
      c.lineTo(b-Math.sign(dx)*10,y-7);c.moveTo(b,y);c.lineTo(b-Math.sign(dx)*10,y+7);
      c.strokeStyle=col;c.lineWidth=3;c.stroke();
    }
    function draw(){
      const solid=phase==='solid',mobile=metal||!solid,lit=field!==0&&mobile;
      const [z,r]=data[material];
      c.clearRect(0,0,640,430);c.lineCap='round';
      label((metal?material:'NaCl')+(phase==='aq'?' (aq)':solid?' (s)':' (l)'),115,40,25);
      c.save();
      if(lit){c.shadowBlur=25;c.shadowColor='#ffe363'}
      ball(432,39,15,lit?'#ffe68a':'#364b5b');
      c.restore();
      c.strokeStyle=lit?'#fff7ca':'#b0c1d1';c.lineWidth=2;
      c.beginPath();c.arc(432,39,15,0,Math.PI*2);c.stroke();
      c.beginPath();c.moveTo(425,32);c.lineTo(439,46);c.moveTo(439,32);c.lineTo(425,46);
      c.strokeStyle=lit?'#915410':'#b0c1d1';c.stroke();
      label(!field?'Field off':lit?'Conducts':'Insulator',522,40,22,lit?'#fff1ac':white);
      if(field){label('E',252,40,21,ice);arrow(319,39,field*89,ice)}
      for(const side of [-1,1]){
        const x=320+side*279,positive=side*field<0;
        c.fillStyle=field?(positive?'#ffaf87':'#83cdff'):'#7191a2';
        c.beginPath();c.roundRect(x-8,Y,16,H,8);c.fill();
        label(field?(positive?'+':'−'):'○',x,65,27);
      }
      c.save();c.beginPath();c.rect(L,Y,W,H);c.clip();
      if(phase==='aq'){
        c.fillStyle='#4086be26';c.fillRect(L,Y,W,H);
        for(let i=0;i<58;i++){
          const x=wrap(i*143+Math.sin(t+i)*10),y=100+(i*37%232)+Math.sin(t+i*29)*9;
          for(const [dx,dy,size] of [[0,0,6],[-6,-5,3],[6,-5,3]])ball(x+dx,y+dy,size,'#8dbce56b');
        }
      }
      if(metal){
        for(const e of electrons){
          if(!e.trail.length)continue;
          c.strokeStyle='#88eaff79';c.lineWidth=2.2;c.beginPath();
          for(const [x,y] of e.trail)c.lineTo(x,y);
          c.lineTo(e.x,e.y);c.stroke();
        }
      }
      for(let i=0;i<ions.length;i++){
        const a=ions[i];
        if(solid){
          a.x=wrap(a.x0+(metal&&a.row<2?slip*W/8:0)+Math.sin(t*5+i*7)*1.5);
          a.y=a.y0+Math.sin(t*4+i*2.7)*1.5;
        }
        const radius=metal?r:a.pos?21:24;
        const symbol=metal?material+q(z):a.pos?'Na⁺':'Cl⁻';
        for(const shift of [-W,0,W])if(a.x+shift+radius>L&&a.x+shift-radius<L+W)disc(a.x+shift,a.y,radius,a.pos,symbol);
      }
      // A passing electron can be behind a label in this projection.
      for(const e of electrons){
        if(ions.some(a=>Math.abs(a.x-e.x)<18&&Math.abs(a.y-e.y)<13))continue;
        ball(e.x,e.y,10,'#83eaff33');ball(e.x,e.y,7.3,'#063e57');
        ball(e.x,e.y,6.2,'#95f0ff');c.fillStyle='#0e3a5b';c.fillRect(e.x-3.6,e.y-1.2,7.2,2.4);
      }
      c.restore();
      if(lit){
        label(metal?'e⁻':'Na⁺',116,389,27,metal?ice:coral);
        arrow(222,389,(metal?-1:1)*field*133,metal?ice:coral);
        label(metal?'I':'Cl⁻',381,389,26,metal?'#fff1ac':aqua);
        arrow(490,389,(metal?1:-1)*field*133,metal?'#fff1ac':aqua);
      }else label(!mobile?'Fixed sites    ·    I = 0':'Random motion    ·    I = 0',320,389,23);
    }
    function refresh(){
      const solid=phase==='solid',cond=metal||!solid;
      const msg=cond?bi('Conductor','导体'):bi('Insulator','绝缘体');
      meter.innerHTML='<strong>'+msg+'</strong><br>'+(
        metal?bi(data[material][0]+' delocalised e⁻ per atom','每个原子贡献 '+data[material][0]+' 个离域电子'):
        solid?bi('No mobile charge carriers','没有可自由移动的载流子'):bi('Mobile Na⁺ and Cl⁻ ions','Na⁺ 和 Cl⁻ 可自由移动'));
      if(metal){
        slider.disabled=!solid;output.textContent=solid?Math.round(slip*100)+'%':'—';
        note('A lattice held by electrons','金属键与延展性',
          'Positive metal ions attract delocalised electrons. In a solid, layers can slide while this attraction remains. Smaller ions and more delocalised electrons generally strengthen bonding and often raise melting points. Compare Na and K.',
          '金属正离子与离域电子之间存在静电吸引。离子层错动后仍受吸引，金属因而有延展性。相似结构中，离子越小、离域电子越多，金属键通常越强。Na⁺ 比 K⁺ 小，钠的金属键较强。');
        const way=field>0?'left':'right',direction=field>0?'左':'右';
        caption(field?'Electrons drift '+way+' towards +. Conventional current I points the other way.':'Electrons move freely in all directions, with no net drift.',
          field?'蓝色电子在无规则运动中整体向'+direction+'侧正极漂移。电流 I 与电子漂移方向相反。':'蓝色离域电子在金属中无规则运动，整体没有定向漂移。');
      }else{
        const notes={
          solid:['A giant ionic lattice','巨型离子晶格','Strong attractions between oppositely charged ions require considerable energy to overcome. NaCl has a high melting point. Its ions vibrate around fixed positions.','晶格中阴阳离子交替排列。克服强烈的静电吸引需要大量能量，所以 NaCl 熔点高。固态时，离子在固定位置附近振动。'],
          melt:['Ions carry charge','离子是载流子','Melting disrupts the regular lattice. In an electric field, Na⁺ drifts towards the negative electrode and Cl⁻ towards the positive electrode.','熔化使规则晶格解体。通电后，Na⁺ 向负极移动，Cl⁻ 向正极移动，两种离子都传递电荷。'],
          aq:['Dissolving NaCl','氯化钠溶于水','Water molecules surround the separated ions. Both ions can now move. Solubility varies between salts. Sparingly soluble salts supply far fewer ions.','水分子包围分离的离子，阴阳离子都能自由移动。各种盐的溶解度不同，难溶盐提供的离子较少。']
        };
        note(...notes[phase]);
        caption(solid?'Ions vibrate around fixed sites. No current flows.':!field?'Mobile ions move randomly. There is no net current.':'Na⁺ drifts towards − and Cl⁻ towards +. Both contribute to the current.',
          solid?'即使通电，固态 NaCl 中的离子也只在格点附近振动。':!field?'离子可以自由移动。断电时无规则运动，净电流为零。':'Na⁺ 向负极、Cl⁻ 向正极漂移，两种离子都能传导电流。');
      }
      meter.innerHTML+='<div class="flow-indicator" data-lit="'+(cond&&field!==0)+'">'+
        (cond&&field?bi('Lamp on · Current '+(field>0?'→':'←'),'灯亮，电流向'+(field>0?'右':'左')):
          field?bi('Lamp off · No mobile ions','灯灭，没有可移动的离子'):bi('Lamp off · No applied field','灯灭，未加电场'))+'</div>';
      canvas.setAttribute('aria-label',(metal?material:'NaCl')+' · '+phase+' · '+(cond?'conducts':'insulates')+' · field '+(field===1?'on':field?'reversed':'off')+
        (cond&&field?' · current '+(field===1?'right':'left')+' · '+(metal?'electrons':'chloride')+' drift '+(field===1?'left':'right'):' · zero current'));
      draw();
    }
    seed();refresh();
    onFrame(advance);
  }
  Bond.register('current',api=>particles(false,api));
  Bond.register('metal',api=>particles(true,api));

  Bond.register('naming',({stage,controls,choose,note,bi,caption})=>{
    // Only combine the listed ions in chemically appropriate textbook examples.
    const ions={
      Na:[1,'sodium','钠'],K:[1,'potassium','钾'],Mg:[2,'magnesium','镁'],Al:[3,'aluminium','铝'],
      'NH₄':[1,'ammonium','铵'],'Cu(I)':[1,'copper(I)','亚铜'],'Cu(II)':[2,'copper(II)','铜'],
      O:[-2,'oxide','氧化'],Cl:[-1,'chloride','氯化'],Br:[-1,'bromide','溴化'],S:[-2,'sulfide','硫化'],
      'CO₃':[-2,'carbonate','碳酸'],'SO₄':[-2,'sulfate','硫酸'],'NO₃':[-1,'nitrate','硝酸'],'HCO₃':[-1,'hydrogen carbonate','碳酸氢'],OH:[-1,'hydroxide','氢氧化']
    };
    const available={
      Al:['O','SO₄','NO₃','OH'],Mg:['Cl','O','Br','S','CO₃','SO₄','NO₃','OH'],Na:['Cl','O','Br','S','CO₃','SO₄','NO₃','HCO₃','OH'],
      K:['Cl','Br','S','CO₃','SO₄','NO₃','HCO₃','OH'],'NH₄':['SO₄','NO₃','Br','Cl','CO₃','HCO₃'],'Cu(I)':['O','Cl','Br'],'Cu(II)':['O','Cl','SO₄','NO₃','OH']
    };
    let pos='Al',neg='O',m=1,n=1;
    const symbol=k=>k.split('(')[0];
    const ion=k=>symbol(k)+q(ions[k][0]);
    const dual=add(controls,'dual');
    function picker(en,zh){
      const label=document.createElement('label');label.innerHTML=bi(en,zh)+'<select aria-label="'+en+'"></select>';
      dual.append(label);return label.lastChild;
    }
    const cation=picker('Cation','阳离子'),anion=picker('Anion','阴离子');
    function populate(el,keys,key){el.replaceChildren(...keys.map(k=>new Option(ion(k),k)));el.value=key}
    populate(cation,Object.keys(available),pos);
    populate(anion,available[pos],neg);
    cation.onchange=()=>{
      pos=cation.value;
      if(!available[pos].includes(neg))neg=available[pos][0];
      populate(anion,available[pos],neg);m=n=1;draw();
    };
    anion.onchange=()=>{neg=anion.value;m=n=1;draw()};
    const [s1,out1]=range(controls,bi,'Number of cations','阳离子数',4,1);
    const [s2,out2]=range(controls,bi,'Number of anions','阴离子数',6,1);
    s1.min=s2.min=1;
    s1.oninput=()=>{m=+s1.value;draw()};s2.oninput=()=>{n=+s2.value;draw()};
    const balance=add(controls,'actions','<button class="action">'+bi('Balance charges','自动配平')+'</button>').firstChild;
    const readout=add(controls,'meter block');
    const gcd=(a,b)=>b?gcd(b,a%b):a;
    const part=(s,num)=>((num>1&&['NH₄','OH','NO₃','CO₃','SO₄','HCO₃'].includes(s))?'('+s+')':symbol(s))+sub(num);
    function draw(){
      const [a,p,cn]=ions[pos],[z,g,zh]=ions[neg],b=-z;
      const M=b/gcd(a,b),N=a/gcd(a,b),net=m*a-n*b;
      const solved=m===M&&n===N;
      balance.onclick=()=>{m=M;n=N;draw()};
      s1.value=m;s2.value=n;out1.textContent=m+' × '+ion(pos);out2.textContent=n+' × '+ion(neg);
      let art=text(158,42,p,24,coral)+text(482,42,g,24,aqua);
      art+=path('M320 25V282','#ffffff30',1.4);
      for(const [s,count,centre,col] of [[pos,m,158,coral],[neg,n,482,aqua]]){
        for(let k=0;k<count;k++){
          const row=Math.floor(k/2),colCount=Math.min(2,count-2*row);
          const x=centre+((k%2)-(colCount-1)/2)*139,y=148+(row-(Math.ceil(count/2)-1)/2)*64;
          art+='<rect x="'+(x-63)+'" y="'+(y-26)+'" width="126" height="52" rx="26" fill="'+col+'19" stroke="'+col+'" stroke-width="1.4"/>';
          art+=text(x,y+9,ion(s),25,col,600);
        }
      }
      art+=text(158,280,'+'+a*m,30,coral,600)+text(482,280,'−'+b*n,30,aqua,600);
      art+=path('M36 306H604','#ffffff40',1.5);
      const message=solved?part(pos,m)+part(neg,n):net===0?'Simplify the ratio':'Net charge   '+(net>0?'+':'')+net;
      art+=text(320,364,message,solved?42:30,solved?aqua:white,600);
      stage.innerHTML=svg(art,ion(pos)+' × '+m+' and '+ion(neg)+' × '+n+'. '+message);
      caption(solved?'Neutral · Simplest whole-number ratio':net===0?'Neutral · Reduce both counts by the same factor.':'Change the counts until the net charge is zero.',
        solved?'电荷平衡，已得到最简整数比。':net===0?'总电荷为零，还需将两种离子数同时约分。':'调整离子数，使正负电荷恰好抵消。');
      const name=p+' '+g;
      readout.innerHTML='<b>'+bi(name[0].toUpperCase()+name.slice(1),zh+cn)+'</b><br>'+bi('Cation name first, then anion.','英文先读阳离子，再读阴离子。');
      if(pos.startsWith('Cu'))note('Copper(I) or copper(II)?','如何区分两种铜离子？','The Roman numeral gives the oxidation state of copper. Oxygen is −2 in both oxides. Cu₂O contains Cu⁺, while CuO contains Cu²⁺.','罗马数字表示铜的氧化态。两种氧化物中氧都是 −2 价。Cu₂O 为氧化亚铜，CuO 为氧化铜。');
      else if(['O','Cl','Br','S'].includes(neg))note('The ending −ide','单原子阴离子命名','These single-atom anions take the ending −ide. Balance charges with the smallest whole numbers. The subscripts count ions, not charges.','这些单原子阴离子的英文名以 -ide 结尾。选用最小整数配平电荷，下标表示离子数，右上标表示电荷。');
      else note('Keep the ion together','原子团作为一个整体','Use parentheses when a polyatomic ion occurs more than once. Carbonate, sulfate and nitrate end in −ate. Hydroxide is OH⁻.','多原子离子出现多次时，用括号括起来再标下标。碳酸根、硫酸根、硝酸根的英文名以 -ate 结尾，氢氧根为 hydroxide。');
    }
    draw();
  });
})();
