// Valence-shell sketches. Electron symbols track their source, not their charge.
window.Bond.register('pairs', ({stage,controls,note,caption,bi,choose})=>{
  const cyan='#8cf2ec', gold='#ffd28a', violet='#e2b3ff', white='#f4fbff';
  const polar=(r,a)=>[r*Math.cos(a*Math.PI/180),r*Math.sin(a*Math.PI/180)];
  const radius={H:44,Br:64,P:63};
  const atom=(s,x,y,kind,lone=[],r=radius[s]||55)=>({s,x,y,kind,lone,r});
  // In a donor link the last pair in the bond comes entirely from atom i.
  const link=(i,j,n=1,donor=false)=>({i,j,n,donor});
  const star=(core,s,angles,dist,free=[],outer=[],order=1)=>({
    atoms:[atom(core,0,0,0,free),...angles.map(a=>atom(s,...polar(dist,a),1,outer.map(b=>a+b)))],
    bonds:angles.map((_,k)=>link(0,k+1,order))
  });
  const samples={
    'HCN':{
      atoms:[atom('H',-78,0,1),atom('C',0,0,0,[],63),atom('N',84,0,1,[0],63)],
      bonds:[link(0,1),link(1,2,3)],
      tip:['One pair or three?', '一对还是三对？',
        'Both nuclei attract the shared electrons. H shares one pair with C. C and N share three pairs, leaving one lone pair on N.',
        '共价键源于两个原子核对共用电子的静电吸引。H 与 C 共用一对，C 与 N 共用三对，N 上剩一对孤电子。']
    },
    'C₂H₂':{
      atoms:[atom('H',-120,0,1),atom('C',-42,0,0,[],63),atom('C',42,0,1,[],63),atom('H',120,0,0)],
      bonds:[link(0,1),link(1,2,3),link(2,3)],
      tip:['Count the C–C pairs','比较碳碳键',
        'In ethyne, each C shares three pairs with the other C and one with H. For comparable carbon bonds, a triple bond is shorter and stronger than a double or single bond.',
        '乙炔中每个碳与另一个碳共用三对电子，与氢共用一对。比较同类碳碳键时，三键比双键和单键更短、更强。']
    },
    'NH₃':{
      ...star('N','H',[0,90,180],76,[-90]),
      tip:['A pair left on nitrogen','氮上的孤对电子',
        'N contributes five outer electrons. Three go into N–H bonds. The other two form a lone pair that can bind H⁺. Compare NH₄⁺.',
        '氮的五个价电子中，三个参与形成 N–H 键，余下两个形成孤对电子，可提供给 H⁺。切换到 NH₄⁺ 查看。']
    },
    'SO₂':{
      ...star('S','O',[30,150],84,[-90],[-53,53],2),
      tip:['Two equivalent S–O bonds','两条等价的 S–O 键',
        'This Lewis model uses two double bonds and a lone pair on S. Each double bond counts as one region in VSEPR. Three regions give a bent molecule here.',
        '此路易斯图用两个双键和硫上的一对孤电子表示。双键各算一个电子域，共三个电子域，分子呈折线形。']
    },
    'HCl':{
      ...star('Cl','H',[180],74,[-90,0,90]),
      tip:['One shared pair','共用一对电子',
        'H has two electrons in its filled shell and Cl has eight. The smaller Cl atom forms a shorter, stronger bond to H than Br does.',
        '氢最外层达到两个电子，氯达到八个。氯原子较小，H–Cl 键比 H–Br 键更短、更强。']
    },
    'HBr':{
      ...star('Br','H',[180],82,[-90,0,90]),
      tip:['Same bond order, different size','键级相同，原子大小不同',
        'Br has three lone pairs, just like Cl in HCl. Its larger outer shell gives a longer, weaker H–Br bond. Diagram sizes are illustrative.',
        '与 HCl 中的氯相同，溴有三对孤电子。溴原子较大，H–Br 键更长、更弱。图示大小不按比例。']
    },
    'BF₃':{
      ...star('B','F',[-90,30,150],86,[],[-85,0,85]),
      tip:['Six around boron','硼周围有六个电子',
        'B shares three pairs and has no lone pair. It has an incomplete octet and can accept a lone pair from a donor.',
        '硼形成三条单键，没有孤对电子，周围仅六个电子，未达到八隅体，可以接受孤对电子。']
    },
    'PCl₅':{
      ...star('P','Cl',[-90,-18,54,126,198],94,[],[-82,0,82]),
      tip:['Ten around phosphorus','磷周围有十个电子',
        'Five P–Cl bonds give P an expanded octet. The flat sketch shows electron accounting. A gaseous PCl₅ molecule has trigonal bipyramidal geometry.',
        '五条 P–Cl 键使磷周围有十个电子。平面点叉图用于清点电子，气态 PCl₅ 分子实际为三角双锥形。']
    },
    'NH₄⁺':{
      atoms:[atom('N',0,0,0),atom('H',76,0,1),atom('H',0,76,1),atom('H',-76,0,1),atom('H',0,-76,1)],
      bonds:[link(0,1),link(0,2),link(0,3),link(0,4,1,true)],
      tip:['NH₃ + H⁺ → NH₄⁺','铵离子的形成',
        'Both electrons of the new bond come from the nitrogen lone pair. H⁺ brings no electrons. In the tetrahedral product all four N–H bonds are equivalent.',
        '配位键中的两个电子均来自氮的孤对电子。H⁺ 不提供电子。形成正四面体的铵离子后，四条 N–H 键等价。']
    },
    'Al₂Cl₆':{
      atoms:[atom('Al',-70,0,0),atom('Al',70,0,0),
        atom('Cl',0,-53,1,[-128,-52]),atom('Cl',0,53,1,[52,128]),
        ...[0,1,2,3].map(i=>{
          const a=[-136,136,-44,44][i], [x,y]=polar(87,a);
          return atom('Cl',(i<2?-70:70)+x,y,1,[a-85,a,a+85]);
        })],
      bonds:[link(0,4),link(0,5),link(1,6),link(1,7),link(0,2),link(1,3),link(2,1,1,true),link(3,0,1,true)],
      tip:['2AlCl₃ ⇌ Al₂Cl₆','氯化铝二聚',
        'In this vapour model each Al starts with six electrons around it. A Cl on each unit donates a lone pair to the other Al. The two bridges complete both octets.',
        '气相示意中，每个 Al 最初周围有六个电子。两个 AlCl₃ 各有一个 Cl 向另一侧的 Al 提供孤对电子。两个氯桥让两个铝都达到八隅体。']
    },
    'CO':{
      atoms:[atom('C',-42,0,0,[180],63),atom('O',42,0,1,[0],63)],
      bonds:[link(1,0,3,true)],
      tip:['Three pairs in CO','一氧化碳的三键',
        'In this model two pairs have one electron from each atom. O supplies both electrons of the third pair. C and O each retain one lone pair.',
        '此模型中，前两对共用电子由两原子各提供一个电子，第三对由氧提供两个电子。碳和氧各保留一对孤电子。']
    }
  };

  const txt=(x,y,s,size,color=white)=>`<text x="${x}" y="${y}" fill="${color}" stroke="none" font-size="${size}" font-weight="600" text-anchor="middle" dominant-baseline="central">${s}</text>`;
  function electron(x,y,k,angle=0){
    return k?`<path d="M-3.5 -3.5L3.5 3.5M-3.5 3.5L3.5 -3.5" transform="translate(${x},${y}) rotate(${-angle})" stroke="${gold}" stroke-linecap="round" stroke-width="2.5"/>`:
      `<circle cx="${x}" cy="${y}" r="4.1" fill="${cyan}"/>`;
  }
  function lonePair(a,angle,r=a.r-12,donor=false){
    const [x,y]=polar(r,angle),[dx,dy]=polar(7,angle+90);
    const X=a.x+x,Y=a.y+y;
    return (donor?`<circle cx="${X}" cy="${Y}" r="13" fill="none" stroke="${violet}" stroke-width="1.5"/>`:'')+
      electron(X+dx,Y+dy,a.kind)+electron(X-dx,Y-dy,a.kind);
  }
  function drawLink(a,b,n,donor,completed){
    const len=Math.hypot(b.x-a.x,b.y-a.y),theta=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
    const m=(len+a.r-b.r)/2, hasDonation=donor&&completed;
    const pairs=n-(donor&&!completed?1:0);
    let body='';
    for(let j=0;j<pairs;j++){
      const donated=hasDonation&&j===pairs-1,slot=j-(pairs-1)/2;
      if(view==='lines'){
        const end=len-23;
        body+=`<path d="M23 ${slot*9.6}H${end}${donated?'m-8 -5l8 5-8 5':''}" fill="none" stroke="${donated?violet:white}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>`;
      }else{
        // The local x axis follows the bond. Stack pairs perpendicular to
        // that axis, centred in the overlap even for unequal shell sizes.
        const y=slot*(pairs===3?26:28),dy=pairs===1?7.5:6;
        if(donated)body+=`<rect x="${m-8}" y="${y-dy-7}" width="16" height="${2*dy+14}" rx="8" fill="#c790ff33" stroke="${violet}" stroke-width="1.5"/>`;
        body+=electron(m,y-dy,a.kind,theta)+electron(m,y+dy,donated?a.kind:b.kind,theta);
      }
    }
    return `<g transform="translate(${a.x} ${a.y}) rotate(${theta})">${body}</g>`;
  }

  let formula='HCN',view='dots',step=2;
  const last=()=>samples[formula].bonds.some(b=>b.donor)?3:2;
  choose(controls,'Species','分子与离子',Object.keys(samples).map(key=>[key,key,'']),formula,v=>{
    formula=v; step=last(); draw();
  });
  choose(controls,'Notation','表示方法',[['dots','Dot & cross','点叉图'],['lines','Bonds','键线']],view,v=>{view=v;draw()});
  const actions=document.createElement('div');
  actions.className='actions';
  actions.innerHTML=`<button type="button">${bi('Back','上一步')}</button><button type="button" class="action"></button>`;
  controls.append(actions);
  const [back,next]=actions.children;
  back.onclick=()=>{step=Math.max(0,step-1);draw()};
  next.onclick=()=>{step=step===last()?0:step+1;draw()};
  const labels=[['Place atoms','排布原子'],['Share pairs','共用电子'],['Add lone pairs','补孤对电子'],['Donate pairs','提供电子对']];

  function draw(){
    const {atoms:positions,bonds,tip}=samples[formula],done=step===last();
    // Keep the two AlCl₃ units apart until the chloride lone pairs are shared.
    const atoms=formula==='Al₂Cl₆'&&!done
      ?positions.map((a,i)=>({...a,x:a.x+([0,2,4,5].includes(i)?-36:36)}))
      :positions;
    labels[2]=formula==='C₂H₂'?['Check lone pairs','核对孤对电子']:['Add lone pairs','补孤对电子'];
    const completePairs=bonds.reduce((sum,b)=>sum+b.n,0);
    const freePairs=atoms.reduce((sum,a)=>sum+a.lone.length,0);
    const transfers=bonds.filter(b=>b.donor).length;
    const shared=step?completePairs-(done?0:transfers):0;
    const free=step<2?0:freePairs+(done?0:transfers);
    const valence=2*(completePairs+freePairs);
    let rings='',symbols='',dots='';
    atoms.forEach((a,k)=>{
      const color=a.kind?gold:cyan;
      const proton=formula==='NH₄⁺'&&k===4&&!done;
      if(view==='dots'&&!proton)rings+=`<circle cx="${a.x}" cy="${a.y}" r="${a.r}" fill="${color}" fill-opacity=".054" stroke="${color}" stroke-opacity=".72" stroke-width="1.6"/>`;
      symbols+=txt(a.x,a.y,proton?'H⁺':a.s,a.s.length>1?23:26);
      if(step>=2)for(const angle of a.lone)dots+=lonePair(a,angle);
    });
    for(const {i,j,n,donor} of bonds){
      const a=atoms[i],b=atoms[j];
      if(step===2&&donor){
        const angle=Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;
        dots+=lonePair(a,formula==='CO'?-105:angle,formula==='CO'?40:31,true);
      }
      if(step)dots+=drawLink(a,b,n,donor,done);
    }
    if(formula==='NH₄⁺'&&done){
      symbols+='<path d="M-117 -120H-127V120H-117 M117 -120H127V120H117" fill="none" stroke="'+white+'" stroke-width="2.5"/>'+txt(144,-117,'+',28);
    }
    const xMin=Math.min(...atoms.map(a=>a.x-a.r)),xMax=Math.max(...atoms.map(a=>a.x+a.r));
    const yMin=Math.min(...atoms.map(a=>a.y-a.r)),yMax=Math.max(...atoms.map(a=>a.y+a.r));
    const zoom=Math.min(1.82,565/(xMax-xMin),282/(yMax-yMin));
    const ethyne=formula==='C₂H₂';
    const mark=(k)=>ethyne?(k?'Left H · right C':'Left C · right H'):[...new Set(atoms.filter(a=>a.kind===k).map(a=>a.s))].join(' / ');
    const key=(x,k)=>`<g transform="translate(${x} 391) scale(1.5)">${electron(ethyne?-64:-27,0,k)}${txt(4,0,mark(k),15)}</g>`;
    const legend=view==='dots'?key(ethyne?180:220,0)+key(ethyne?466:400,1):txt(320,391,donorText(),22);
    const title=labels[step][0];
    stage.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 424" role="img" aria-label="${formula} · ${title}. ${shared} shared pairs. ${free} lone pairs shown." style="width:100%;height:auto;display:block;font-family:Arial,sans-serif;stroke:none;fill:none">
      ${txt(78,32,formula,27)}${txt(485,32,(step+1)+' / '+(last()+1)+'   '+title,22,'#d2e1ef')}
      <g transform="translate(320 206) scale(${zoom}) translate(${-(xMax+xMin)/2} ${-(yMax+yMin)/2})">${rings+symbols+dots}</g>
      ${legend}</svg>`;
    caption(`${valence} valence electrons · ${shared} shared pairs and ${free} lone pairs shown.`,`共 ${valence} 个价电子，图中已画 ${shared} 对成键电子、${free} 对孤电子。平面图不表示键角。`);
    if(step===2&&!done)note('Follow the marked pair','追踪紫框中的孤对电子',
      'The ring marks a lone pair on the donor. Advance one step to see which atom accepts it.',
      '紫框标记供体上的孤对电子。前进一步，观察由哪个原子接受。');
    else note(...tip);
    back.disabled=step===0;
    next.innerHTML=done?bi('Build again','重新绘制'):bi(...labels[step+1]);
  }
  function donorText(){return last()===3?'→   Donor to acceptor':'One line per shared pair'}
  draw();
});
