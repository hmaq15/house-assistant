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
const composer=document.getElementById('composerForm'),promptInput=document.getElementById('prompt');
function syncComposer(){const hasText=promptInput.value.trim().length>0;composer.classList.toggle('is-typing',document.activeElement===promptInput||hasText);composer.classList.toggle('has-text',hasText);}
promptInput.addEventListener('focus',syncComposer);promptInput.addEventListener('blur',syncComposer);promptInput.addEventListener('input',syncComposer);
composer.addEventListener('click',event=>{if(!event.target.closest('button'))promptInput.focus()});syncComposer();document.querySelector('.composer-mic')?.addEventListener('click',()=>notify('Voice input is not connected yet.'));
composer.addEventListener('submit',event=>{event.preventDefault();const value=promptInput.value.trim();if(!value)return;const user=document.createElement('div'),reply=document.createElement('div');user.className='bubble user';user.textContent=value;reply.className='bubble house';reply.textContent='AUREN’s AI service is not connected yet. Your message has not been sent to an AI service.';document.getElementById('chat').append(user,reply);promptInput.value='';syncComposer();});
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

/* AUREN Presence Engine v2 — continuous 3D ribbon mesh, custom WebGL. */
(function(){
 const canvas=document.getElementById('presenceCanvas'); if(!canvas)return;
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:false,preserveDrawingBuffer:false})||canvas.getContext('experimental-webgl',{alpha:true,antialias:true});
 if(!gl){canvas.classList.add('presence-fallback');return;}
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const VS='attribute vec3 aPosition;attribute vec3 aNormal;uniform mat4 uMVP;uniform mat4 uModel;varying vec3 vNormal;varying vec3 vPosition;void main(){vec4 p=uModel*vec4(aPosition,1.0);vPosition=p.xyz;vNormal=normalize(mat3(uModel)*aNormal);gl_Position=uMVP*vec4(aPosition,1.0);}';
 const FS='precision mediump float;varying vec3 vNormal;varying vec3 vPosition;uniform vec3 uLight;uniform float uOpacity;void main(){vec3 N=normalize(vNormal);vec3 V=normalize(vec3(0.0,0.0,3.2)-vPosition);vec3 L=normalize(uLight-vPosition);float diff=max(dot(N,L),0.0);float fres=pow(1.0-max(dot(N,V),0.0),2.1);float spec=pow(max(dot(reflect(-L,N),V),0.0),42.0);float rim=pow(1.0-abs(dot(N,V)),3.0);vec3 gold=vec3(0.72,0.39,0.19);vec3 champagne=vec3(1.0,0.86,0.65);vec3 col=mix(gold,champagne,clamp(diff*.72+spec*.8+fres*.42,0.0,1.0));col+=vec3(1.0,.48,.16)*rim*.23;float alpha=uOpacity*(.19+diff*.36+fres*.48+spec*.42);gl_FragColor=vec4(col,clamp(alpha,0.0,.94));}';
 function shader(type,src){const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(sh));return sh;}
 let program;try{program=gl.createProgram();gl.attachShader(program,shader(gl.VERTEX_SHADER,VS));gl.attachShader(program,shader(gl.FRAGMENT_SHADER,FS));gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(program));}catch(e){console.error('AUREN WebGL:',e);canvas.classList.add('presence-fallback');return;}
 gl.useProgram(program);
 // One continuous closed ribbon. Its centreline follows a four-lobed rose knot;
 // the z excursion and cross-width twist create genuine over/under crossings.
 const T=512,W=24,positions=[],normals=[],indices=[];
 function point(t,v){
   const r=1.04*Math.cos(2*t),x=r*Math.cos(t),y=r*Math.sin(t);
   const z=.29*Math.sin(2*t)+.12*Math.sin(4*t);
   const eps=.001,rr=1.04*Math.cos(2*(t+eps)),xx=rr*Math.cos(t+eps),yy=rr*Math.sin(t+eps);
   let tx=xx-x,ty=yy-y,tl=Math.hypot(tx,ty)||1;tx/=tl;ty/=tl;
   const twist=Math.sin(t*2.0)*.72;
   const nx=-ty*Math.cos(twist),ny=tx*Math.cos(twist),nz=Math.sin(twist);
   const width=.19*Math.sin(Math.PI*Math.min(1,Math.max(0,(Math.sin(t*2)+1)*.5))*.55)+.095;
   return [x+nx*v*width,y+ny*v*width,z+nz*v*width];
 }
 for(let i=0;i<=T;i++){const t=i/T*Math.PI*2;for(let j=0;j<=W;j++){const v=j/W*2-1;positions.push(...point(t,v));}}
 for(let i=0;i<T;i++)for(let j=0;j<W;j++){const a=i*(W+1)+j,b=a+W+1;indices.push(a,b,a+1,b,b+1,a+1);}
 const accum=new Float32Array(positions.length);
 for(let k=0;k<indices.length;k+=3){const ia=indices[k]*3,ib=indices[k+1]*3,ic=indices[k+2]*3;const ax=positions[ib]-positions[ia],ay=positions[ib+1]-positions[ia+1],az=positions[ib+2]-positions[ia+2],bx=positions[ic]-positions[ia],by=positions[ic+1]-positions[ia+1],bz=positions[ic+2]-positions[ia+2];const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx;for(const q of [ia,ib,ic]){accum[q]+=nx;accum[q+1]+=ny;accum[q+2]+=nz;}}
 for(let i=0;i<accum.length;i+=3){const l=Math.hypot(accum[i],accum[i+1],accum[i+2])||1;normals.push(accum[i]/l,accum[i+1]/l,accum[i+2]/l);}
 const pb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(positions),gl.STATIC_DRAW);
 const nb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(normals),gl.STATIC_DRAW);
 const ib=gl.createBuffer();gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const posLoc=gl.getAttribLocation(program,'aPosition'),normLoc=gl.getAttribLocation(program,'aNormal');
 gl.bindBuffer(gl.ARRAY_BUFFER,pb);gl.enableVertexAttribArray(posLoc);gl.vertexAttribPointer(posLoc,3,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ARRAY_BUFFER,nb);gl.enableVertexAttribArray(normLoc);gl.vertexAttribPointer(normLoc,3,gl.FLOAT,false,0,0);
 const mvpLoc=gl.getUniformLocation(program,'uMVP'),modelLoc=gl.getUniformLocation(program,'uModel'),lightLoc=gl.getUniformLocation(program,'uLight'),opacityLoc=gl.getUniformLocation(program,'uOpacity');
 function mat(rx,ry,aspect){const c=Math.cos,s=Math.sin;const cx=c(rx),sx=s(rx),cy=c(ry),sy=s(ry);const model=[cy,0,-sy,0,sx*sy,cx,sx*cy,0,cx*sy,-sx,cx*cy,0,0,0,0,1];const f=1.8,near=.1,far=10,proj=[f/aspect,0,0,0,0,f,0,0,0,0,(far+near)/(near-far),-1,0,0,(2*far*near)/(near-far),0];const view=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,-3.25,1];function mul(a,b){const o=new Array(16);for(let r=0;r<4;r++)for(let c=0;c<4;c++){o[c*4+r]=0;for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];}return o;}return {model,mvp:mul(proj,mul(view,model))};}
 let width=1,height=1,raf=0,visible=true,last=0,rotation=0;
 function resize(){const r=canvas.getBoundingClientRect();const dpr=Math.min(devicePixelRatio||1,1.5);width=Math.max(1,Math.round(r.width*dpr));height=Math.max(1,Math.round(r.height*dpr));canvas.width=width;canvas.height=height;gl.viewport(0,0,width,height);render(0);}
 function render(t){gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.disable(gl.CULL_FACE);const angle=reduced.matches?0:Math.sin(t*.00012)*.045;const m=mat(.16+Math.sin(t*.00018)*.025,angle,width/height);gl.uniformMatrix4fv(mvpLoc,false,new Float32Array(m.mvp));gl.uniformMatrix4fv(modelLoc,false,new Float32Array(m.model));gl.uniform3f(lightLoc,-1.2,1.6,2.1);gl.uniform1f(opacityLoc,.96);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0);}
 function tick(t){raf=0;if(!visible||document.hidden)return;if(!last||t-last>32){render(t);last=t;}raf=requestAnimationFrame(tick);}
 function start(){if(!raf&&visible&&!document.hidden&&!reduced.matches)raf=requestAnimationFrame(tick);else if(reduced.matches)render(0);}
 function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
 const observer=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)start();else stop();},{threshold:.05});observer.observe(canvas);
 document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
 reduced.addEventListener?.('change',()=>{if(reduced.matches){stop();render(0);}else start();});
 new ResizeObserver(resize).observe(canvas);resize();start();
})();
if('serviceWorker'in navigator){window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js?v=15').then(registration=>registration.update()).catch(error=>console.error('AUREN service worker:',error)),{once:true});}
