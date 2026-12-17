// A shared, click-to-open experiment palette. Same-page links keep the existing hash router.
function mountChemLabs(page){
  'use strict';
  mountCourseNav('chemistry',null);
  const nav=document.querySelector('.course-nav');
  nav.setAttribute('aria-label','Chemistry');
  const zh=s=>'<span class="zh" lang="zh">'+s+'</span>';
  const groups=[
    ['Ions & metals','离子与金属',[
      ['ionic','Electron transfer','离子键与电子转移','e⁻'],
      ['labs-chemistry-nacl','NaCl lattice','晶格与脆性','NaCl','index.html'],
      ['current','Mobile ions','离子导电','±'],
      ['naming','Charge balance','离子命名与配平','Σq'],
      ['metal','Metallic bonding','金属键与离域电子','Mg']
    ]],
    ['Bonds & molecules','成键与分子',[
      ['pairs','Shared pairs','共价键与配位键','•×'],
      ['networks','Covalent structures','巨型晶格与简单分子','C₆₀'],
      ['shapes','VSEPR in 3D','电子域与分子形状','∠'],
      ['shape','Molecular polarity','分子极性','δ⁺','chemistry.html'],
      ['imf','Intermolecular forces','分子间作用力','⋯','chemistry.html']
    ]],
    ['Properties','物质性质',[
      ['trends','Group trends','族趋势与熔沸点','ΔT','chemistry.html'],
      ['water','Hydrogen bonding','氢键与水的性质','H₂O','chemistry.html']
    ]],
    ['Practice','动手练习',[
      ['ionic-practice','Draw ionic diagrams','离子点叉图练习','[ ]'],
      ['naming-practice','Naming compounds','化合物命名练习','CO₂','naming.html'],
      ['summary','Polarity & forces quiz','极性与分子间作用力自测','?','chemistry.html']
    ]]
  ];
  const trigger=document.createElement('button');
  trigger.id='chem-switch';
  trigger.type='button';
  trigger.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"/></svg>Switch lab '+zh('切换实验');
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls','chem-directory');
  nav.prepend(trigger);
  const panel=document.createElement('dialog');
  panel.id='chem-directory';
  panel.setAttribute('aria-labelledby','chem-directory-title');
  function render([en,cn,rows]){
    return '<section><h3>'+en+' '+zh(cn)+'</h3>'+rows.map(([id,name,local,mark,file='bonding.html'])=>{
      const url=file==='naming.html'?file:(file===page?'':file)+'#'+id;
      return '<a data-lab="'+id+'" href="'+url+'"><i aria-hidden="true">'+mark+'</i><span>'+name+' '+zh(local)+'</span></a>';
    }).join('')+'</section>';
  }
  panel.innerHTML='<div class="directory-head"><h2 id="chem-directory-title">Chemistry labs '+zh('切换实验')+'</h2><button autofocus type="button" aria-label="Close 关闭"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M5 19L19 5"/></svg></button></div>'+
    '<div class="directory-groups">'+render(groups[0])+render(groups[1])+'<div>'+render(groups[2])+render(groups[3])+'</div></div>'+
    '<a class="directory-all" href="index.html#labs-chemistry">All chemistry labs '+zh('返回化学实验室')+' ↗</a>';
  document.body.append(panel);
  trigger.onclick=()=>{panel.showModal();panel.scrollTop=0};
  panel.querySelector('button').onclick=()=>panel.close();
  panel.addEventListener('click',e=>{
    const a=e.target.closest('a');
    if(a){
      if(a.getAttribute('aria-current'))e.preventDefault();
      panel.close();
    }else if(e.target===panel){
      const b=panel.getBoundingClientRect();
      if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)panel.close();
    }
  });
  return (_,slug)=>{
    if(panel.open)panel.close();
    for(const link of panel.querySelectorAll('[data-lab]')){
      if(link.dataset.lab===slug)link.setAttribute('aria-current','page');
      else link.removeAttribute('aria-current');
    }
  };
}
