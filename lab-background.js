'use strict';
// A separate display preference. The drawing, simulation and page theme are untouched.
const labBackground=(()=>{
 const key='utopia.lab.background';
 const options={blue:['Navy','深蓝底'],black:['Black','黑底'],white:['White','白底']};
 let stored='blue';
 try{const v=localStorage.getItem(key);if(Object.hasOwn(options,v))stored=v}catch{}
 function mount(host,apply){
  const picker=document.createElement('label');
  picker.className='labBackground';
  const select=document.createElement('select');
  select.setAttribute('aria-label','Canvas background · 画布背景');
  select.title='Canvas background · 画布背景';
  picker.append(select);
  host.prepend(picker);
  function translate(){
   const lang=Number(!document.documentElement.classList.contains('no-zh'));
   Object.values(options).forEach((text,i)=>select.options[i].textContent=text[lang])
  }
  function display(value=stored){
   select.value=value;
   picker.dataset.color=value;
   apply(value)
  }
  for(const key of Object.keys(options))select.add(new Option("",key));
  translate();display();
  new MutationObserver(translate).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
  select.onchange=()=>{
   stored=select.value;
   try{localStorage.setItem(key,stored)}catch{}
   display()
  };
  return {display}
 }
 return {mount}
})();
