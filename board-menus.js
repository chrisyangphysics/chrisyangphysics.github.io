'use strict';
// Native select is retained for browsers without popovers. Both entry points
// commit through the select's change handler, never through a hover event.
const boardMenus=(()=>{
 const $=id=>document.getElementById(id);
 function diagram(svg,{cables,symbols}){
  svg.innerHTML=cables+symbols;
  const {x,y,width,height}=svg.getBBox();
  svg.setAttribute('viewBox',[x-32,y-32,width+64,height+64].join(' '))
 }
 function mount({select,trigger,panel,list,apply,preview,restore,prepare}){
  if(!panel.showPopover)return;
  trigger.hidden=panel.hidden=false;select.hidden=true;
  let items=[],active,source;
  const open=()=>panel.matches(':popover-open');
  function position(){
   if(!open())return;
   const box=trigger.getBoundingClientRect();
   const {width,height}=panel.getBoundingClientRect();
   const x=select.id==='which'?box.right-width:box.left;
   const y=box.bottom+8+height>innerHeight&&box.top>height+8?box.top-height-8:box.bottom+8;
   panel.style.left=Math.max(8,Math.min(innerWidth-width-8,x))+'px';
   panel.style.top=Math.max(8,Math.min(innerHeight-height-8,y))+'px'
  }
  function highlight(item,scroll=false){
   if(!item)return;
   if(active!==item){
    active?.setAttribute('aria-selected','false');
    active=item;item.setAttribute('aria-selected','true');
    list.setAttribute('aria-activedescendant',item.id);
    preview(item.dataset.key,item.textContent)
   }
   if(scroll)item.scrollIntoView({block:'nearest'})
  }
  function populate(){
   list.replaceChildren();active=null;items=[];
   let group;
   for(const opt of select.options){
    if(!opt.value)continue;
    if(opt.parentNode.tagName==='OPTGROUP'&&group!==opt.parentNode){
     group=opt.parentNode;
     const heading=document.createElement('b');heading.textContent=group.label;list.append(heading)
    }
    const item=document.createElement('div');
    item.id=list.id+'-'+opt.value;item.dataset.key=opt.value;item.textContent=opt.textContent;
    item.setAttribute('role','option');item.setAttribute('aria-selected','false');
    list.append(item);items.push(item)
   }
   source=select.value||'basic'
  }
  function commit(){
   if(!active||!open())return;
   const value=active.dataset.key;
   panel.hidePopover();select.value=value;
   select.dispatchEvent(new Event('change',{bubbles:true}));
   trigger.focus({preventScroll:true})
  }
  panel.onbeforetoggle=e=>{
   panel.toggleAttribute('data-open',e.newState==='open');
   if(e.newState==='open'){prepare?.();populate()}
   else restore?.()
  };
  panel.ontoggle=()=>{
   if(!open())return;
   position();list.focus({preventScroll:true});list.scrollTop=0;
   highlight(items.find(el=>el.dataset.key===source)||items[0],true);
   position()
  };
  let touch=false;
  list.onpointerdown=e=>{touch=e.pointerType==='touch'};
  list.onpointerover=e=>{
   if(e.pointerType==='mouse')highlight(e.target.closest('[role=option]'))
  };
  list.onclick=e=>{
   const item=e.target.closest('[role=option]');
   if(!item)return;
   highlight(item);
   if(!touch&&e.pointerType!=='touch')commit()
  };
  apply.onclick=commit;
  list.onkeydown=e=>{
   const idx=items.indexOf(active);
   const next={ArrowUp:idx-1,ArrowDown:idx+1,Home:0,End:items.length-1}[e.key];
   if(next!=null){e.preventDefault();highlight(items[Math.max(0,Math.min(next,items.length-1))],true)}
   else if(e.key==='Enter'||e.key===' '){e.preventDefault();commit()}
  };
  panel.onkeydown=e=>e.stopPropagation();
  panel.onfocusout=e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget)&&open())panel.hidePopover()};
  window.addEventListener('resize',position);
  window.addEventListener('scroll',e=>{if(e.target!==list)position()},true)
 }
 return {mount,diagram}
})();
