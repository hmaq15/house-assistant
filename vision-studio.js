/* AUREN Vision Studio — private, browser-local portrait grading.
   This first milestone performs deterministic colour/exposure processing only.
   It does not claim neural relighting or face-identity reconstruction. */
(()=>{
  const root=document.getElementById('visionStudio');
  if(!root)return;
  const fileInput=document.getElementById('visionFile');
  const canvas=document.getElementById('visionCanvas');
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  const empty=document.getElementById('visionEmpty');
  const preview=document.getElementById('visionPreview');
  const status=document.getElementById('visionStatus');
  const exportButton=document.getElementById('visionExport');
  const compareButton=document.getElementById('visionCompare');
  const sliders=['exposure','contrast','saturation','warmth','tint'];
  const defaults={exposure:0,contrast:0,saturation:0,warmth:0,tint:0};
  const presets={
    source:{label:'Source',...defaults},
    window:{label:'Soft Window',exposure:5,contrast:5,saturation:-5,warmth:4,tint:0},
    editorial:{label:'Editorial',exposure:2,contrast:13,saturation:-8,warmth:1,tint:1},
    golden:{label:'Golden Hour',exposure:4,contrast:8,saturation:7,warmth:22,tint:2},
    cinematic:{label:'Warm / Cool',exposure:-3,contrast:17,saturation:-7,warmth:10,tint:-3},
    lowkey:{label:'Low Key',exposure:-12,contrast:23,saturation:-12,warmth:3,tint:0}
  };
  let source=null,sourceUrl='',imageName='portrait',values={...defaults},rendering=false;
  const clamp=(v,min=0,max=255)=>Math.max(min,Math.min(max,v));
  const readValues=()=>Object.fromEntries(sliders.map(key=>[key,Number(document.getElementById('vision-'+key).value)]));
  function syncControls(){
    sliders.forEach(key=>{
      const el=document.getElementById('vision-'+key),out=document.getElementById('vision-'+key+'Value');
      el.value=values[key];out.textContent=(values[key]>0?'+':'')+values[key];
      el.style.setProperty('--fill',((values[key]-Number(el.min))/(Number(el.max)-Number(el.min))*100)+'%');
    });
    document.querySelectorAll('[data-vision-preset]').forEach(b=>b.classList.toggle('active',b.dataset.visionPreset===activePreset()));
  }
  function activePreset(){
    return Object.keys(presets).find(key=>sliders.every(k=>presets[key][k]===values[k]))||'custom';
  }
  function transform(){
    if(!source||rendering)return;
    rendering=true;
    try{
      const imageData=ctx.getImageData(0,0,canvas.width,canvas.height),d=imageData.data;
      const exposure=Math.pow(2,values.exposure/50),contrast=(259*(values.contrast+255))/(255*(259-values.contrast)),sat=1+values.saturation/100;
      const warm=values.warmth*0.55,tint=values.tint*0.35;
      for(let i=0;i<d.length;i+=4){
        let r=d[i]*exposure,g=d[i+1]*exposure,b=d[i+2]*exposure;
        const l=.2126*r+.7152*g+.0722*b;
        r=l+(r-l)*sat;g=l+(g-l)*sat;b=l+(b-l)*sat;
        r=(r-128)*contrast+128+warm;
        g=(g-128)*contrast+128-tint;
        b=(b-128)*contrast+128-warm*.72;
        d[i]=clamp(r);d[i+1]=clamp(g);d[i+2]=clamp(b);
      }
      ctx.putImageData(imageData,0,0);
    }finally{rendering=false;}
  }
  function render(){
    if(!source)return;
    ctx.clearRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(source,0,0,canvas.width,canvas.height);
    transform();
    preview.hidden=false;empty.hidden=true;exportButton.disabled=false;compareButton.disabled=false;
    status.textContent='LOCAL PROCESSING · '+canvas.width+' × '+canvas.height;
  }
  function setPreset(name){
    const p=presets[name];if(!p)return;
    values=Object.fromEntries(sliders.map(k=>[k,p[k]??0]));syncControls();render();
  }
  fileInput.addEventListener('change',async()=>{
    const file=fileInput.files&&fileInput.files[0];if(!file)return;
    if(!file.type.startsWith('image/')){status.textContent='Please choose an image file.';return;}
    if(sourceUrl)URL.revokeObjectURL(sourceUrl);
    sourceUrl=URL.createObjectURL(file);imageName=(file.name||'portrait').replace(/\.[^.]+$/,'').replace(/[^a-z0-9_-]+/gi,'-').slice(0,60)||'portrait';
    status.textContent='READING IMAGE…';
    try{
      const image=await createImageBitmap(file);
      const scale=Math.min(1,1800/Math.max(image.width,image.height));
      canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
      source=image;values={...defaults};syncControls();render();
    }catch(error){status.textContent='Could not open this image. Try a JPG, PNG or WebP.';console.error(error);}
  });
  sliders.forEach(key=>document.getElementById('vision-'+key).addEventListener('input',()=>{
    values=readValues();syncControls();render();
  }));
  document.querySelectorAll('[data-vision-preset]').forEach(b=>b.addEventListener('click',()=>setPreset(b.dataset.visionPreset)));
  document.getElementById('visionReset').addEventListener('click',()=>{values={...defaults};syncControls();render();});
  let comparing=false;
  function showOriginal(on){if(!source)return;comparing=on;if(on){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.drawImage(source,0,0,canvas.width,canvas.height);status.textContent='ORIGINAL · HOLD TO COMPARE';}else{render();}}
  compareButton.addEventListener('pointerdown',e=>{e.preventDefault();showOriginal(true);});
  ['pointerup','pointercancel','pointerleave'].forEach(type=>compareButton.addEventListener(type,()=>{if(comparing)showOriginal(false);}));
  compareButton.addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();showOriginal(true);}});
  compareButton.addEventListener('keyup',()=>{if(comparing)showOriginal(false);});
  exportButton.addEventListener('click',()=>{
    if(!source)return;
    canvas.toBlob(blob=>{
      if(!blob){status.textContent='Export failed. Try a smaller image.';return;}
      const url=URL.createObjectURL(blob),a=document.createElement('a');
      a.href=url;a.download=imageName+'-auren-grade.jpg';document.body.appendChild(a);a.click();a.remove();
      setTimeout(()=>URL.revokeObjectURL(url),1500);
      status.textContent='EXPORTED · '+canvas.width+' × '+canvas.height+' JPG';
    },'image/jpeg',.94);
  });
  syncControls();
})();