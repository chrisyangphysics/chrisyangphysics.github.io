/* Independent lab views share one navigation, clock and language preference. */
window.Bond=(()=>{
  'use strict';
  const chapters=[
    ['ionic','Ions','离子键','Electron transfer','离子键与电子转移','NaCl lattice · Brittle fracture','氯化钠晶格与脆裂','index.html#labs-chemistry-nacl'],
    ['current','Conduction','导电','Mobile ions','离子导电','Water as a solvent','水与溶解性','chemistry.html#water'],
    ['naming','Formulae','化学式','Names & charges','离子命名与电荷平衡','Electron transfer','电子转移','#ionic'],
    ['metal','Metals','金属键','Metallic bonding','金属键与离域电子','Compare ionic conduction','对比离子导电','#current'],
    ['pairs','Sharing','共价键','Shared pairs','共价键与配位键','Bond polarity','键的极性','chemistry.html#shape'],
    ['networks','Structures','晶体结构','Covalent structures','巨型共价结构与简单分子','Intermolecular forces','分子间作用力','chemistry.html#imf'],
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
  const play=get('playback');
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
    const idx=Math.max(0,chapters.findIndex(c=>c[0]===location.hash.slice(1)));
    const [slug,a,b,title,zh,enLink,zhLink,url]=chapters[idx];
    if(typeof dispose==='function')dispose();
    frame=null;dispose=null;schedule();
    stage.dataset.scene=slug;stage.replaceChildren();controls.replaceChildren();
    get('notes').replaceChildren();get('caption').replaceChildren();
    setNav('chemistry',slug);
    document.title=title+' · Chemistry · Chris’s Utopia';
    [...get('bond-index').children].forEach((el,i)=>i===idx?el.setAttribute('aria-current','page'):el.removeAttribute('aria-current'));
    get('plate').textContent='0'+(idx+1)+' / '+a;
    get('experiment').innerHTML=bi(title,zh);
    get('related').innerHTML='<span>'+bi('Explore further','相关实验')+'</span><a href="'+url+'">'+bi(enLink,zhLink)+' ↗</a>';
    for(const [id,dir] of [['back',-1],['next',1]]){
      const row=chapters[idx+dir],link=get(id);
      link.href=row?'#'+row[0]:'index.html#labs-chemistry';
      link.innerHTML=(dir<0?'← ':'')+(row?bi(row[1],row[2]):bi('Labs','实验室'))+(dir>0?' →':'');
    }
    get('progress').textContent=(idx+1)+' / '+chapters.length;
    dispose=scenes.get(slug)({stage,controls,note,caption,bi,choose,onFrame:fn=>{frame=fn;schedule()}});
  }
  function start(){
    const links=chapters.map(([id,en,zh],i)=>'<a href="#'+id+'"><b>0'+(i+1)+'</b>'+bi(en,zh)+'</a>').join('');
    setNav=mountCourseNav('chemistry','<div>'+links+'<a href="chemistry.html#shape">'+bi('Polarity & intermolecular forces','极性与分子间作用力')+' ↗</a></div>');
    get('bond-index').innerHTML=links;
    get('lang').onclick=()=>setPref('zh',root.classList.toggle('en')?'0':'1');
    get('theme').onclick=()=>setPref('theme',root.classList.toggle('dark')?'dark':'light');
    get('reset').onclick=mount;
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
  const circle=(x,y,r,fill,stroke='none',w=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'" stroke-width="'+w+'"/>';
  const path=(d,c,w=2)=>'<path d="'+d+'" stroke="'+c+'" stroke-width="'+w+'" fill="none"/>';
  const cross=(x,y,r=5.5)=>path('M'+(x-r)+' '+(y-r)+'l'+2*r+' '+2*r+'m0 -'+2*r+'l-'+2*r+' '+2*r,coral,3.5);
  const svg=(s,label,height=402)=>'<svg viewBox="0 0 640 '+height+'" role="img" aria-label="'+label+'" xmlns="http://www.w3.org/2000/svg">'+s+'</svg>';
  const clamp=v=>Math.max(0,Math.min(1,v));
  const q=n=>n===0?'':(['','','²','³'][Math.abs(n)]+(n>0?'⁺':'⁻'));
  const sub=n=>n>1?'₀₁₂₃₄₅₆₇₈₉'[n]:'';
  const add=(p,css,s='')=>{const box=document.createElement('div');box.className=css;box.innerHTML=s;p.append(box);return box};
  const range=(parent,bi,en,zh,max,value)=>{
    const el=add(parent,'','<label><span class="readline"><span>'+bi(en,zh)+'</span><output></output></span><input type="range" min="0" max="'+max+'" value="'+value+'"></label>');
    return [el.querySelector('input'),el.querySelector('output')];
  };
  Bond.register('ionic',({stage,controls,note,bi,choose,caption,onFrame})=>{
    // A separate transfer button starts or stops the finite electron-transfer sequence.
    const salts={
      NaCl:['Na',1,'Cl',1,'2,8,1','2,8,7'],
      'MgCl₂':['Mg',2,'Cl',1,'2,8,2','2,8,7'],
      KCl:['K',1,'Cl',1,'2,8,8,1','2,8,7'],
      'Al₂O₃':['Al',3,'O',2,'2,8,3','2,6']
    };
    let formula='NaCl',progress=1,running=false;
    choose(controls,'Formula unit','化学式',Object.keys(salts).map(key=>[key,key,'']),formula,v=>{formula=v;running=false;progress=1;draw()});
    const [slider,summary]=range(controls,bi,'Electron transfer','电子转移',600,600);
    const btn=add(controls,'actions','<button>'+bi('Atoms','原子')+'</button><button class="action">'+bi('Transfer','转移电子')+'</button><button>'+bi('Ions','离子')+'</button>');
    const meter=add(controls,'meter block');
    const [before,move,after]=btn.children;
    function jump(v){running=false;progress=v;draw()}
    before.onclick=()=>jump(0);after.onclick=()=>jump(1);
    slider.oninput=()=>jump(+slider.value/600);
    move.onclick=()=>{
      if(running){running=false;draw();return}
      if(progress>=1)progress=0;
      running=true;
      onFrame(advance);
      draw();
    };
    function draw(){
      const [metal,z,nonmetal,n,a,b]=salts[formula],count=z*n;
      const p=progress*count,landed=Math.floor(p+1e-8),left=Math.ceil(p-1e-8);
      const radius=count===6?41:count===2?61:87;
      const centre=(j,amount)=>[0,1].includes(amount)?204:amount===2?124+160*j:100+j*111;
      const spot=(x,y,i)=>[x+radius*Math.cos(Math.PI*(i*.25+.125)),y+radius*Math.sin(Math.PI*(i*.25+.125))];
      let s=text(158,33,metal+'   '+a,22,coral,600)+text(481,33,nonmetal+'   '+b,22,aqua,600);
      function ion(x,y,name,charge,isMetal){
        const color=isMetal?coral:aqua,r=radius,weight=r>50?32:26;
        s+=circle(x,y,r,isMetal?'#f6a54d12':'#38b5bc16',isMetal?'#cc9058':'#4ab6b7',1.6);
        s+=text(x,y+weight*.33,name,weight,white,600);
        if(charge){
          const h=r+12;
          for(const sign of [-1,1])s+=path('M'+(x+sign*(r+10))+' '+(y-h)+'h'+(sign*9)+'v'+(2*h)+'h'+(-sign*9),white);
          s+=text(x+r+33,y-h+15,q(charge),32,color,600);
        }
      }
      const from=[],to=[];
      for(let j=0;j<n;j++){
        const x=158,y=centre(j,n),lost=Math.max(0,Math.min(z,left-j*z));
        ion(x,y,metal,lost,true);
        for(let k=0;k<z;k++)from.push(spot(x,y,[-1,0,1][k]));
        if(lost===z)for(let k=0;k<8;k++)s+=cross(...spot(x,y,k),radius<50?4.2:5);
      }
      for(let j=0;j<z;j++){
        const x=481,y=centre(j,z),got=Math.max(0,Math.min(n,landed-j*n));
        ion(x,y,nonmetal,-got,false);
        for(let k=0;k<n;k++)to.push(spot(x,y,3+k));
        for(let k=0;k<8;k++)if(k<3||k>=3+n)s+=circle(...spot(x,y,k),radius<50?5.5:7,aqua);
      }
      from.forEach(([x,y],i)=>{
        const [X,Y]=to[i],t=clamp(p-i),v=t*t*(3-2*t);
        const tx=x+(X-x)*v,ty=y+(Y-y)*v-38*Math.sin(Math.PI*v);
        if(t>0&&t<1)s+=circle(tx,ty,16,'#ffcf7133',coral,1);
        s+=cross(tx,ty,radius<50?4.5:6.4);
      });
      if(count===1)s+=text(320,213,progress===1?'⋯':progress===0?'→':'',32,'#9cbacd');
      s+=text(320,399,formula+'    ·    '+count+' e⁻',24,white,600);
      stage.innerHTML=svg(s,formula+' · '+landed+' of '+count+' electrons transferred',418);
      summary.textContent=landed+' / '+count+' e⁻';
      slider.value=Math.round(progress*600);
      move.innerHTML=running?bi('Stop','停止'):bi('Transfer','转移电子');
      meter.innerHTML='<span class="bond-mark">'+n+' '+metal+q(z)+'　+　'+z+' '+nonmetal+q(-n)+'</span>'+bi('Final charge','最终总电荷')+'　+'+count+' − '+count+' = 0';
      caption('× Metal electrons　• Non-metal electrons. Outermost occupied shell shown.','叉表示金属的电子，点表示非金属的电子。只画最外层，顶部数字为原子排布。');
      if(meter.dataset.id!==formula){
        meter.dataset.id=formula;
        note('Opposite charges attract','异号离子相吸','An ionic bond is the electrostatic attraction between oppositely charged ions. Greater charge and shorter separation strengthen a pair’s attraction. Compare Mg²⁺ with Na⁺, or Na⁺ with larger K⁺, beside Cl⁻.','离子键是阴阳离子间的静电吸引。电荷量越大、间距越小，吸引越强。与 Cl⁻ 配对时，Mg²⁺ 比 Na⁺ 吸引更强，Na⁺ 又强于半径更大的 K⁺。');
      }
    }
    draw();
    function advance(dt){
      if(!running){onFrame(null);return}
      progress=Math.min(1,progress+dt/(1.1+.85*salts[formula][1]*salts[formula][3]));
      if(progress===1)running=false;
      draw();
    }
  });
  // Both views use the same field direction so the carrier comparison is immediate.
  function particles(metal,{stage,controls,note,bi,choose,caption,onFrame}){
    const canvas=document.createElement('canvas');
    stage.append(canvas);
    canvas.width=1280;canvas.height=840;
    canvas.style.width='100%';canvas.style.height='auto';
    canvas.setAttribute('role','img');
    const c=canvas.getContext('2d');c.scale(2,2);
    let material='Na',phase='solid',field=true,slip=0,t=0,offset=0;
    const data={K:[1,28],Na:[1,26],Mg:[2,23],Al:[3,21]};

    if(metal)choose(controls,'Metal','金属',Object.keys(data).map(m=>[m,m,'']),material,m=>{material=m;refresh()});
    const phases=[['solid','Solid','固态'],['melt','Molten','熔融']];
    if(!metal)phases.push(['aq','Aqueous','水溶液']);
    choose(controls,'State','物态',phases,phase,v=>{phase=v;offset=0;refresh()});
    choose(controls,'Electric field','电场',[[true,'On','通电'],[false,'Off','断电']],field,v=>{field=v;refresh()});
    let slider,output;
    if(metal){
      [slider,output]=range(controls,bi,'Slide the upper layers','推动上层金属离子',100,0);
      slider.oninput=()=>{slip=+slider.value/100;output.textContent=slider.value+'%';draw()};
    }
    const meter=add(controls,'meter block');
    const wrap=(x,len)=>((x%len)+len)%len;
    const label=(s,x,y,size,color=white,weight=600)=>{
      c.fillStyle=color;c.font=weight+' '+size+'px Arial,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(s,x,y)
    };
    function disc(x,y,r,warm,s){
      const g=c.createRadialGradient(x-r*.34,y-r*.42,r*.08,x,y,r);
      [warm?'#ffe3ab':'#b3fff5',warm?'#ffa867':'#55cdbc',warm?'#bc533e':'#148b96'].forEach((v,i)=>g.addColorStop(i*.5,v));
      c.fillStyle=g;c.beginPath();c.arc(x,y,r,0,7);c.fill();
      label(s,x,y+1,Math.min(r*.98,22),'#071b2b',700);
    }
    function flow(x,y,dx,col){
      c.beginPath();c.moveTo(x,y);c.lineTo(x+dx,y);
      c.lineTo(x+dx-Math.sign(dx)*9,y-6);c.moveTo(x+dx,y);c.lineTo(x+dx-Math.sign(dx)*9,y+6);
      c.strokeStyle=col;c.lineWidth=2.6;c.stroke();
    }
    function draw(){
      const solid=phase==='solid',mobile=metal||!solid;
      const [z,r]=data[material];
      c.clearRect(0,0,640,420);c.lineCap='round';
      label(metal?material:phase==='aq'?'NaCl (aq)':solid?'NaCl (s)':'NaCl (l)',104,37,23);
      label(!field?'Field off':mobile?'Conducts':'No ion drift',516,37,21,field&&mobile?aqua:white);
      if(field)flow(262,37,116,'#b3c7e4');
      for(const sign of [-1,1]){
        const x=320+sign*279;
        c.fillStyle=field?(sign<0?'#ffa27e':'#77cbff'):'#7191a2';
        c.beginPath();c.roundRect(x-8,105,16,223,7);c.fill();
        label(field?(sign<0?'+':'−'):'○',x,81,27);
      }
      c.save();c.beginPath();c.rect(58,61,524,298);c.clip();
      if(phase==='aq'){
        c.fillStyle='#4086be2a';c.fillRect(58,78,524,270);
        for(let i=0;i<47;i++){
          const x=71+wrap(i*147+Math.sin(t+i)*9,500),y=96+wrap(i*37+Math.sin(t+i*24)*7,236);
          c.fillStyle='#8dbce565';
          for(const [dx,dy,size] of [[0,0,6],[-6,-5,3],[6,-5,3]]){
            c.beginPath();c.arc(x+dx,y+dy,size,0,7);c.fill();
          }
        }
      }
      // Fixed sites vibrate locally. Oppositely charged mobile ions drift in opposite directions.
      for(let j=0;j<4;j++){
        const y0=109+j*68;
        for(let i=0;i<(solid?8:6);i++){
          const pos=metal||(solid?(j+i)%2===0:j%2===0),k=j*29+i;
          const x0=solid?91+i*65+(metal&&j<2?slip*65:0):94+i*87+((j*19)%56)+(metal?0:(pos?1:-1)*offset);
          const x=58+wrap(x0-58,solid?520:522)+(solid?1.3:10)*Math.sin(t*2.4+k*7);
          const y=y0+(solid?1.3:11)*Math.sin(t*2+k*1.7);
          const radius=metal?r:pos?21:25;
          const symbol=metal?material+q(z):pos?'Na⁺':'Cl⁻';
          for(const shift of [-522,0,522])if(x+shift+radius>58&&x+shift-radius<582)disc(x+shift,y,radius,pos,symbol);
        }
      }
      if(metal){
        // Model free carriers between the ion rows, with random motion even in zero field.
        const count=(solid?32:24)*z;
        for(let i=0;i<count;i++){
          const j=i%5,x=65+wrap(i*109.13+14*Math.sin(3*t+25*i)-offset*2.2,508),y=75+j*68+Math.sin(i*19+3.6*t)*5;
          c.fillStyle='#90edff';c.shadowBlur=10;c.shadowColor='#83e6ff';
          c.beginPath();c.arc(x,y,5.7,0,7);c.fill();c.shadowBlur=0;
          c.fillStyle='#0e3a5b';c.fillRect(x-3,y-1,6,2);
        }
      }
      c.restore();
      if(metal){
        label('e⁻',199,383,26,ice);
        if(field)flow(447,383,-179,ice);else label('Random motion',361,383,22);
      }else if(!solid&&field){
        label('Na⁺',133,383,23,coral);flow(176,383,96,coral);
        label('Cl⁻',507,383,23,aqua);flow(465,383,-96,aqua);
      }else label(solid?'Fixed sites':'Random motion',320,383,21);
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
        caption(solid?'Gold ions vibrate in layers. Blue electrons can carry charge.':'In the liquid, delocalised electrons still carry charge.',
          solid?'橙色金属离子在格点附近振动，蓝色离域电子可在晶格中移动。':'熔融金属中离域电子仍能导电，规则离子层消失。');
      }else{
        const notes={
          solid:['A giant ionic lattice','巨型离子晶格','Strong attractions between oppositely charged ions require considerable energy to overcome. NaCl has a high melting point. Its ions vibrate around fixed positions.','晶格中阴阳离子交替排列。克服强烈的静电吸引需要大量能量，所以 NaCl 熔点高。固态时，离子在固定位置附近振动。'],
          melt:['Ions carry charge','离子是载流子','Melting disrupts the regular lattice. In an electric field, Na⁺ drifts towards the negative electrode and Cl⁻ towards the positive electrode.','熔化使规则晶格解体。通电后，Na⁺ 向负极移动，Cl⁻ 向正极移动，两种离子都传递电荷。'],
          aq:['Dissolving NaCl','氯化钠溶于水','Water molecules surround the separated ions. Both ions can now move. Solubility varies between salts. Sparingly soluble salts supply far fewer ions.','水分子包围分离的离子，阴阳离子都能自由移动。各种盐的溶解度不同，难溶盐提供的离子较少。']
        };
        note(...notes[phase]);
        caption('Orange Na⁺ · Teal Cl⁻ · Motion in the bulk only.','橙色 Na⁺，青色 Cl⁻。只展示材料内部的运动，未模拟电极反应。');
      }
      canvas.setAttribute('aria-label',(metal?material:'NaCl')+' · '+phase+' · '+(cond?'conducts':'insulates')+' · field '+(field?'on':'off'));
      draw();
    }
    refresh();
    onFrame(dt=>{t+=dt;if(field)offset+=dt*42;draw()});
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
