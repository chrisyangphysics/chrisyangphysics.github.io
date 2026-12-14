/* Lychee, a bicolour ragdoll. Self-contained original artwork.
   The four interaction classes have no transform of their own. */
(() => {
 let serial=0;
 window.makeLychee=function(){
  const id='lychee'+(++serial)+'-';
  const ink='#43333a',ivory='#fffbef',milk='#fffdf5';
  const paint=(f,c,w)=>' fill="'+(f||'none')+'"'+(c?' stroke="'+c+'" stroke-width="'+(w||3.6)+'"':'');
  const p=(d,f,c,w)=>'<path d="'+d+'"'+paint(f,c,w)+'/>';
  const l=(d,c=ink,w=2)=>p(d,null,c,w);
  const e=(x,y,a,b,f,c,w)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"'+paint(f,c,w)+'/>';
  const dot=(x,y,r,f,c,w)=>e(x,y,r,r,f,c,w);
  const g=(tr,body)=>'<g transform="'+tr+'">'+body+'</g>';
  const group=(name,body)=>'<g class="ly-'+name+'">'+body+'</g>';
  const fill=name=>'url(#'+id+name+')';
  function shade(name,colors,coords='x1="0" x2="0" y1="0" y2="1"'){
   let tag=coords.includes('cx=')?'radialGradient':'linearGradient';
   return '<'+tag+' id="'+id+name+'" '+coords+'>'+colors.split(' ').map((c,i,a)=>'<stop offset="'+i/(a.length-1)+'" stop-color="#'+c+'"/>').join('')+'</'+tag+'>'
  }
  const defs=shade('tail','a07d67 715248 473139 332532','cx=".74" cy=".28" r=".75"')+
   shade('back','fae1b6 d5ab84 b18a70 8c6454','cx=".48" cy=".12" r=".82"')+
   shade('ruff','fffef7 fff8e7 f5e9d6 dfc6af','cx=".4" cy=".34" r=".74"')+
   shade('head','f4dfbc fff3d8 fdf3e6 f1dfcb')+
   shade('ear','332532 493039 836653')+
   shade('inner','8a6159 c08877 f5c7a4')+
   shade('mask','322332 483035 73534a b99373','cx=".51" cy=".58" r=".66"')+
   shade('iris','212845 225581 59bfea b9f8f5')+
   shade('paw','fffdf3 fff5e1 e7cdb8')+
   shade('scarf','ff694b ee3e2e b9282a')+
   shade('berry','ffae77 fa5c4b d11b34','cx=".31" cy=".23" r=".79"');
  const tail=group('tail',
   p('M297 378C334 388 389 380 404 340Q408 329 396 316L407 320Q395 298 400 281L408 291Q405 240 444 217L435 234Q466 202 496 218Q482 221 479 228C519 228 538 263 530 311L524 300C528 332 513 365 495 385L509 379Q480 423 434 436L450 437C396 465 329 462 286 441Z',fill('tail'),ink,4.5)+
   p('M415 328Q428 249 477 245L466 252Q500 242 514 276Q499 260 486 263L495 270C462 257 443 293 435 321L432 302Z','#e0b88b50')+
   p('M360 431Q451 427 483 372L464 382Q482 355 481 331Q457 385 409 405L420 392Z','#241a2c63')+
   l('M451 235q-23 13-29 39M500 308q4-14-1-21M455 402q21-12 30-28M417 420l14-6','#d7a77795',3));
  const back=p('M133 417Q101 360 151 284Q215 191 313 238C336 250 330 271 354 284Q387 300 398 328L401 320Q403 340 399 350L407 342Q409 410 377 442C346 467 181 461 133 417Z',fill('back'),ink,4.2)+
   p('M332 440Q377 435 390 386L376 398Q388 376 380 342Q374 329 359 324Q349 319 326 330Q357 344 349 376L345 363Q341 406 306 433Z','#82574670')+
   l('M370 323Q349 302 324 319M378 334l-4-5','#fff2ca95',4.6);
  const paw=(x,y,s)=>g('translate('+x+' '+y+') scale('+s+')',
    p('M-33 1Q-29-27-3-25Q31-26 34 4Q38 25 1 24Q-40 25-33 1Z',fill('paw'),ink,3.8)+
    p('M-29 9Q-16 19 31 9Q26 24-9 22Q-27 21-29 9','#c4a58b59')+
    l('M-12 22Q-16 14-12 9M6 23Q3 16 7 10','#b99482',2.9));
  const legs=p('M156 342Q147 389 151 431C154 452 190 459 212 447L228 429Q251 448 293 441L313 348Z',fill('ruff'),ink,3.9)+
    p('M154 364L215 408L221 441L228 431L258 449L304 419L301 370Z','#c4a0837a')+
    l('M235 374L232 404L226 400L227 431M314 370Q312 393 298 408L307 406L298 418','#735347',3.4)+
    paw(339,439,.84)+paw(180,439,1.05)+paw(265,441,1.02);
  const ruff=p('M145 224C112 260 103 283 106 308L116 301Q99 337 118 364L123 350Q137 379 166 394L160 378Q175 394 201 398L195 387Q214 400 238 406L233 395Q270 399 294 371L291 384Q318 370 329 345L334 355Q355 332 347 302L356 307Q354 272 311 234Z',fill('ruff'),ink,4)+
   p('M129 329Q144 354 177 361L170 352Q205 375 243 371L232 364Q277 371 299 346Q298 353 292 357Q323 340 338 316Q330 347 304 361L308 355Q282 387 223 386L230 393Q207 389 184 377L187 384Q141 371 129 329','#dec6ad72')+
   l('M161 335Q171 346 189 348L185 339Q203 352 225 354M277 348Q287 346 298 335','#dfbfa387',3.4);
  // A narrow scarf echoes the original school cat and leaves the white chest visible.
  const scarf=p('M274 255C336 263 377 280 400 269Q395 285 379 292L397 307Q374 321 309 297L279 292Z',fill('scarf'),ink,4)+
   p('M357 275Q366 287 351 306L362 308Q376 286 368 275Z','#ffbe57')+
   p('M128 218Q206 259 318 220Q344 228 331 262C316 307 170 318 119 264Q109 247 128 218Z',fill('scarf'),ink,4.2)+
   l('M139 272Q175 290 238 288','#ff9861',5)+
   p('M159 258Q169 272 157 286L170 289Q182 277 174 263Z','#ffc363');
  const pin=g('translate(299 280) rotate(-12)',
   p('M0-11Q-23-10-23-29Q-5-32 0-11Q11-36 29-28Q22-11 0-11Z','#458b61',ink,3)+
   l('M-12-23L0-11L16-22','#a0cd6b',2.6)+
   dot(0,3,19,'#ffc96b',ink,3.3)+dot(0,3,15,fill('berry'),'#b73431',1.2)+
   l('M-11 3l3-4 3 2M-2-5l3-2 3 2M-2 7l4-4 3 3M7-1l3-2 2 2M-8 10l2-2 2 2','#ffe4a8',2.2));
  const ear=p('M-122-23C-133-56-135-110-121-123C-112-131-66-106-38-78Z',fill('ear'),ink,4.1)+
   p('M-117-46C-121-83-120-103-114-109Q-88-102-65-75Z',fill('inner'),'#49303a',3.2)+
   p('M-118-48L-121-84Q-108-76-103-65L-104-86L-80-73L-88-86L-63-75L-80-43Z','#f0d3af')+
   l('M-124-95L-123-106M-103-114L-92-109','#ab8163',2.3);
  const face=p('M-127-31Q-117-71-65-86L-73-92Q-53-94-38-91Q-20-98-17-105Q-8-105-4-98L15-106Q20-102 16-96Q32-97 54-88L70-91L66-86Q112-73 128-33L137-43Q141-34 137-16Q148 0 147 24L141 20Q150 41 140 60L135 52Q126 74 101 80L108 82Q84 99 55 98L57 102Q12 117-37 106L-33 111Q-70 106-93 90L-90 95Q-124 83-137 61L-130 62Q-151 44-144 14L-149 17Q-149 1-139-17L-139-38Z',fill('head'),ink,4.3)+
   p('M-140 30Q-124 54-106 53L-118 49Q-70 86-8 81Q95 84 138 37Q128 73 83 79L91 82Q50 104 0 101Q-51 100-72 86L-68 92Q-118 74-140 30','#c49c704d');
  function patch(left){
   return g(left?'scale(-1 1)':'translate(0 1)',
    p('M10-78Q38-98 68-78L61-77Q92-73 109-54L117-64L119-45L128-50Q128-26 135-15L129-18Q140 5 136 28L131 26Q132 47 118 54Q75 43 47 21Q26 8 22-25Q19-54 5-79',fill('mask'))+
    p('M26-66Q64-90 106-49L91-55L111-37Q81-54 70-46L74-52Q53-59 34-45Z','#ecbe8f4f')+
    l('M48-32Q56-37 67-34','#d5a57f',5))
  }
  const blaze=p('M-24-3L-29-30L-23-25L-24-54L-20-49Q-19-66-15-73L-11-69L-2-87L6-75L13-78L21-60L26-61L24-38L28-40L23-17Q30 17 50 21Q68 21 75 47Q68 76 30 71Q0 87-34 72Q-78 82-82 44Q-76 21-44 20Q-30 14-24-3',milk)+
   e(-97,38,14,6,'#ff9c89bf')+e(97,38,14,6,'#ff9c89bf');
  function eye(x){
   return g('translate('+x+' 3)',
    e(0,0,28.5,29,'#e0edf2',ink,3)+
    group('look',
      dot(0,-2,25.4,fill('iris'),'#252137',2)+
      l('M-19 9Q-12 21 0 20T19 9','#b7faff',2.5)+
      e(0,-5,16.6,19.2,'#171a30')+
      e(-5,-8,9,11,'#303555')+
      dot(-8,-14,6.3,'#fff')+dot(8,-8,2.7,'#fff')+dot(9,11,2.8,'#90ecff')+
      l('M-16 13l1-3M-11 16l.6-2M15 13l-2-3','#fff',1.2))+
    l('M-27-10Q-20-31 3-30Q24-29 29-7','#33212b',4.3))
  }
  const eyes=group('eyes',eye(-57)+eye(57));
  const muzzle=p('M-51 53Q-32 68 0 49Q27 70 52 51Q45 69 16 66Q0 83-19 66Q-43 70-51 53','#e9cfb673')+
   l('M0 36v11M-25 50Q-15 60 0 47Q14 60 26 48',ink,3.7)+
   p('M-11 29C-13 22 13 22 11 29Q7 38 0 38Q-7 38-11 29Z','#f48f86','#713e3a',2.8)+
   e(-4,28,3.5,1.8,'#ffe6df')+
   l('M-93 22Q-126 14-162 20M-96 29Q-128 29-159 43M89 25Q134 13 163 18M93 33Q133 29 161 38','#503c3a',2.3)+
   l('M-90 21L-117 17M91 24L116 18','#fff7de',2.6);
  const head=group('head',g('rotate(6 230 235) translate(230 166)',ear+g('scale(-1 1)',ear)+face+patch(true)+patch(false)+blaze+eyes+muzzle));
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 500" fill="none" stroke="none" stroke-linejoin="round" stroke-linecap="round" aria-label="Lychee · 荔枝" role="img"><defs>'+defs+'</defs>'+
   e(281,449,194,22,'#3f292b16')+e(249,455,136,13,'#3f292b1c')+tail+back+legs+ruff+scarf+head+pin+'</svg>';
 };
})();
