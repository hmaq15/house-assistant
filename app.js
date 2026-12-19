const pageIds=['home','memory','devices','vision','create','settings'];
function showPage(id){pageIds.forEach(name=>document.getElementById(name).classList.toggle('active',name===id));document.querySelectorAll('[data-page]').forEach(button=>button.classList.toggle('selected',button.dataset.page===id));window.scrollTo({top:0,behavior:'instant'});}
document.querySelectorAll('[data-page]').forEach(button=>button.addEventListener('click',()=>showPage(button.dataset.page)));
document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>showPage(button.dataset.open)));
const toast=document.getElementById('toast');let toastTimer;
function notify(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),2300);}
document.getElementById('menuButton').addEventListener('click',()=>notify('Use the navigation below to explore AUREN.'));
const quietSwitch=document.getElementById('quietSwitch'),quietButton=document.getElementById('quiet');
function setQuiet(enabled){quietSwitch.checked=enabled;localStorage.setItem('aurenQuiet',enabled?'1':'0');quietButton.classList.toggle('is-quiet',enabled);notify(enabled?'Quiet mode enabled':'Quiet mode disabled');}
setQuietInitial();
function setQuietInitial(){const enabled=localStorage.getItem('aurenQuiet')==='1';quietSwitch.checked=enabled;quietButton.classList.toggle('is-quiet',enabled);}
quietButton.addEventListener('click',()=>setQuiet(!quietSwitch.checked));
quietSwitch.addEventListener('change',()=>setQuiet(quietSwitch.checked));
const composer=document.getElementById('composerForm'),promptInput=document.getElementById('prompt');composer.addEventListener('click',event=>{if(!event.target.closest('button'))promptInput.focus()});document.querySelector('.composer-mic')?.addEventListener('click',()=>notify('Voice input is not connected yet.'));
composer.addEventListener('submit',event=>{event.preventDefault();const value=promptInput.value.trim();if(!value)return;const user=document.createElement('div'),reply=document.createElement('div');user.className='bubble user';user.textContent=value;reply.className='bubble house';reply.textContent='AUREN’s AI service is not connected yet. Your message has not been sent to an AI service.';document.getElementById('chat').append(user,reply);promptInput.value='';});
const canvas=document.getElementById('colorWheel'),ctx=canvas.getContext('2d',{alpha:true}),hueSlider=document.getElementById('hue'),satSlider=document.getElementById('saturation'),brightSlider=document.getElementById('brightness');
let hue=32,saturation=100,brightness=75,power=true,dragging=false;
function hsvToRgb(h,s,v){s/=100;v/=100;const chroma=v*s,x=chroma*(1-Math.abs((h/60)%2-1)),m=v-chroma;let rgb;if(h<60)rgb=[chroma,x,0];else if(h<120)rgb=[x,chroma,0];else if(h<180)rgb=[0,chroma,x];else if(h<240)rgb=[0,x,chroma];else if(h<300)rgb=[x,0,chroma];else rgb=[chroma,0,x];return rgb.map(value=>Math.round((value+m)*255));}
function toHex(rgb){return '#'+rgb.map(value=>value.toString(16).padStart(2,'0')).join('').toUpperCase();}
function renderWheel(){const size=canvas.width,center=size/2,radius=center-1,image=ctx.createImageData(size,size),data=image.data;for(let y=0;y<size;y++){for(let x=0;x<size;x++){const dx=x-center,dy=center-y,distance=Math.hypot(dx,dy),index=(y*size+x)*4;if(distance<=radius+1){const angle=(Math.atan2(dy,dx)*180/Math.PI+360)%360,colour=hsvToRgb(angle,Math.min(100,distance/radius*100),100);data[index]=colour[0];data[index+1]=colour[1];data[index+2]=colour[2];data[index+3]=Math.round(Math.max(0,Math.min(1,radius+.65-distance))*255);}}}ctx.clearRect(0,0,size,size);ctx.putImageData(image,0,0);const angle=hue*Math.PI/180,distance=radius*saturation/100,px=center+Math.cos(angle)*distance,py=center-Math.sin(angle)*distance;ctx.beginPath();ctx.arc(px,py,8,0,Math.PI*2);ctx.fillStyle=toHex(hsvToRgb(hue,saturation,brightness));ctx.fill();ctx.lineWidth=2.2;ctx.strokeStyle='#f4dfbd';ctx.stroke();ctx.beginPath();ctx.arc(center,center,2.5,0,Math.PI*2);ctx.fillStyle='#fff0d8';ctx.fill();}
function syncRange(range,value){range.value=value;range.style.setProperty('--control-value',value);}
function update(){const colour=toHex(hsvToRgb(hue,saturation,brightness)),pureHue=toHex(hsvToRgb(hue,100,100)),dot=document.getElementById('lightDot'),swatch=document.getElementById('selectedSwatch');document.getElementById('hueSliderValue').textContent=Math.round(hue)+'°';document.getElementById('satValue').textContent=saturation+'%';document.getElementById('brightValue').textContent=brightness+'%';document.getElementById('lightReadout').textContent=colour+' · '+saturation+'% saturation · '+brightness+'% brightness';dot.style.background=colour;dot.style.boxShadow='0 0 13px '+colour;swatch.style.background=colour;swatch.style.color=colour;syncRange(hueSlider,Math.round(hue));syncRange(satSlider,saturation);syncRange(brightSlider,brightness);satSlider.style.setProperty('--track','linear-gradient(90deg,#302b26,'+pureHue+')');brightSlider.style.setProperty('--track','linear-gradient(90deg,#171514,'+toHex(hsvToRgb(hue,saturation,100))+')');canvas.setAttribute('aria-valuenow',String(Math.round(hue)));canvas.setAttribute('aria-valuetext',Math.round(hue)+' degrees hue, '+saturation+' percent saturation');renderWheel();}
function selectFromPointer(event){const rect=canvas.getBoundingClientRect(),x=(event.clientX-rect.left)*canvas.width/rect.width-canvas.width/2,y=canvas.height/2-(event.clientY-rect.top)*canvas.height/rect.height,radius=canvas.width/2-1,distance=Math.hypot(x,y);if(distance>radius)return;hue=(Math.atan2(y,x)*180/Math.PI+360)%360;saturation=Math.min(100,Math.round(distance/radius*100));update();}
canvas.addEventListener('pointerdown',event=>{dragging=true;canvas.setPointerCapture(event.pointerId);selectFromPointer(event);});
canvas.addEventListener('pointermove',event=>{if(dragging)selectFromPointer(event);});
canvas.addEventListener('pointerup',()=>dragging=false);canvas.addEventListener('pointercancel',()=>dragging=false);
canvas.addEventListener('keydown',event=>{if(event.key==='ArrowRight')hue=(hue+5)%360;else if(event.key==='ArrowLeft')hue=(hue+355)%360;else return;event.preventDefault();update();});
hueSlider.addEventListener('input',()=>{hue=Number(hueSlider.value);update();});
satSlider.addEventListener('input',()=>{saturation=Number(satSlider.value);update();});
brightSlider.addEventListener('input',()=>{brightness=Number(brightSlider.value);update();});
document.getElementById('lightPower').addEventListener('click',event=>{power=!power;event.currentTarget.classList.toggle('off',!power);document.getElementById('lightDot').style.opacity=power?'1':'.2';notify('Preview power '+(power?'on':'off')+' · bulb not connected');});
document.getElementById('applyLight').addEventListener('click',()=>{const detail={hue,saturation,brightness,color:toHex(hsvToRgb(hue,saturation,brightness)),power};window.dispatchEvent(new CustomEvent('auren:light-command',{detail}));notify('Colour updated in local preview');});
document.getElementById('resetLight').addEventListener('click',()=>{hue=32;saturation=100;brightness=75;power=true;document.getElementById('lightPower').classList.remove('off');document.getElementById('lightDot').style.opacity='1';update();notify('Lighting preview reset');});
update();

/* AUREN Presence Engine — lightweight procedural translucent ribbon sculpture.
   Inspired by the geometry, Fresnel and restrained lighting principles reviewed
   in Hypercube / Hero Shader. It is purpose-built for the mobile home screen. */
(function(){
 const canvas=document.getElementById('presenceCanvas');
 if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:true,desynchronized:true});
 if(!ctx)return;
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 let width=0,height=0,dpr=1,raf=0,visible=true,last=0,phase=0;
 const TAU=Math.PI*2;
 function resize(){
   const rect=canvas.getBoundingClientRect();
   dpr=Math.min(window.devicePixelRatio||1,1.5);
   width=Math.max(1,rect.width);height=Math.max(1,rect.height);
   canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
   ctx.setTransform(dpr,0,0,dpr,0,0);
   draw(0);
 }
 function ribbon(angle,phaseShift,now){
   const cx=width/2,cy=height/2,scale=Math.min(width,height)*.39;
   const breathe=1+Math.sin(now*.00042+phaseShift)*.012;
   ctx.save();ctx.translate(cx,cy);ctx.rotate(angle);ctx.scale(scale/180*breathe,scale/180*breathe);
   // Folded petal: two asymmetric translucent surfaces meet at the luminous core.
   const g=ctx.createLinearGradient(-18,-10,150,12);
   g.addColorStop(0,'rgba(255,238,204,.04)');
   g.addColorStop(.18,'rgba(255,225,181,.34)');
   g.addColorStop(.43,'rgba(245,177,105,.15)');
   g.addColorStop(.72,'rgba(255,232,196,.42)');
   g.addColorStop(1,'rgba(105,57,32,.08)');
   ctx.beginPath();
   ctx.moveTo(0,0);
   ctx.bezierCurveTo(25,-34,56,-112,112,-130);
   ctx.bezierCurveTo(153,-144,181,-101,157,-58);
   ctx.bezierCurveTo(129,-8,55,9,0,0);
   ctx.closePath();
   ctx.fillStyle=g;ctx.fill();
   const edge=ctx.createLinearGradient(0,-125,160,-20);
   edge.addColorStop(0,'rgba(255,244,221,.88)');
   edge.addColorStop(.38,'rgba(255,191,119,.68)');
   edge.addColorStop(.72,'rgba(255,225,184,.9)');
   edge.addColorStop(1,'rgba(178,105,56,.22)');
   ctx.strokeStyle=edge;ctx.lineWidth=1.25;ctx.shadowColor='rgba(246,165,91,.48)';ctx.shadowBlur=8;
   ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(25,-34,56,-112,112,-130);ctx.bezierCurveTo(153,-144,181,-101,157,-58);ctx.stroke();
   // Inner folded edge gives the lobe its twisted, woven appearance.
   ctx.shadowBlur=4;ctx.strokeStyle='rgba(255,233,202,.55)';ctx.lineWidth=.75;
   ctx.beginPath();ctx.moveTo(0,0);ctx.bezierCurveTo(58,-20,78,-72,112,-130);ctx.stroke();
   ctx.restore();
 }
 function draw(now){
   ctx.clearRect(0,0,width,height);
   const cx=width/2,cy=height/2,r=Math.min(width,height)*.43;
   // Subtle ambient halo, never a rectangular backdrop.
   const halo=ctx.createRadialGradient(cx,cy,0,cx,cy,r);
   halo.addColorStop(0,'rgba(229,151,77,.13)');halo.addColorStop(.48,'rgba(177,96,44,.045)');halo.addColorStop(1,'rgba(0,0,0,0)');
   ctx.fillStyle=halo;ctx.fillRect(0,0,width,height);
   // Four interwoven lobes; slight phase offsets create a dimensional weave.
   ribbon(-Math.PI/2,0,now);ribbon(0,1.4,now);ribbon(Math.PI/2,2.8,now);ribbon(Math.PI,4.2,now);
   // Fine circular motion trace, broken into two delicate arcs.
   ctx.save();ctx.translate(cx,cy);ctx.rotate(-.24+Math.sin(now*.00013)*.018);
   ctx.beginPath();ctx.ellipse(0,0,r*.99,r*.77,-.2,Math.PI*1.05,Math.PI*1.82);
   ctx.strokeStyle='rgba(211,133,72,.25)';ctx.lineWidth=.65;ctx.shadowColor='#d58b4e';ctx.shadowBlur=5;ctx.stroke();
   ctx.beginPath();ctx.ellipse(0,0,r*.99,r*.77,-.2,Math.PI*.05,Math.PI*.72);
   ctx.strokeStyle='rgba(255,223,181,.18)';ctx.lineWidth=.7;ctx.stroke();ctx.restore();
   // Four-point centre light.
   const pulse=1+Math.sin(now*.0011)*.12;
   const glow=ctx.createRadialGradient(cx,cy,0,cx,cy,20*pulse);
   glow.addColorStop(0,'rgba(255,247,224,1)');glow.addColorStop(.12,'rgba(255,206,137,.95)');glow.addColorStop(.38,'rgba(245,155,72,.22)');glow.addColorStop(1,'rgba(245,155,72,0)');
   ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,20*pulse,0,TAU);ctx.fill();
   ctx.save();ctx.translate(cx,cy);ctx.rotate(Math.PI/4);ctx.fillStyle='rgba(255,239,210,.94)';ctx.shadowColor='#ffb65f';ctx.shadowBlur=12;ctx.beginPath();ctx.moveTo(0,-7*pulse);ctx.quadraticCurveTo(2,-2,7*pulse,0);ctx.quadraticCurveTo(2,2,0,7*pulse);ctx.quadraticCurveTo(-2,2,-7*pulse,0);ctx.quadraticCurveTo(-2,-2,0,-7*pulse);ctx.fill();ctx.restore();
 }
 function tick(t){raf=0;if(!visible||document.hidden)return;if(!last)last=t;if(t-last>=32){draw(t);last=t;}raf=requestAnimationFrame(tick);}
 function start(){if(!raf&&!reduced.matches&&visible&&!document.hidden)raf=requestAnimationFrame(tick);else if(reduced.matches)draw(0);}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)start();else stop();},{threshold:.05});
 observer.observe(canvas);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 reduced.addEventListener?.('change',()=>{if(reduced.matches){stop();draw(0);}else start();});
 new ResizeObserver(resize).observe(canvas);
 resize();start();
})();

if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(error=>console.error('AUREN service worker:',error)),{once:true});}
