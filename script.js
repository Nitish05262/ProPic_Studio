const fileInput=document.querySelector('#fileInput'),photo=document.querySelector('#photo'),preview=document.querySelector('#preview'),statusText=document.querySelector('#status');
const frameCanvas=document.querySelector('#frameCanvas'),frameDecor=document.querySelector('#frameDecor');
const controls=['brightness','contrast','saturation','warmth'];let originalUrl=null,originalImage=null,currentFrame='none',sketchMode=false;
const defaults={brightness:100,contrast:100,saturation:100,warmth:0};
const frames={
  love:{bg:'#ffb0c6',border:'#ff4f88',inner:'#fff0f5',ornament:'#ff4f88',decor:['♥','♥','♥','♥']},
  cute:{bg:'#dacaff',border:'#9d75ef',inner:'#fff',ornament:'#7d57c7',decor:['★','•ᴗ•','✿','★']},
  funny:{bg:'#ffe568',border:'#4fc3ef',inner:'#ff6b89',ornament:'#ff4c82',decor:['LOL','★',':-)','WOW']},
  birthday:{bg:'#ffe59a',border:'#ff8c42',inner:'#fff4cf',ornament:'#d45b34',decor:['🎂','🎈','✦','🎉']},
  friendship:{bg:'#b4e8ff',border:'#478ce8',inner:'#e6f8ff',ornament:'#2670be',decor:['✦','♥','♥','✦']},
  travel:{bg:'#b8eadb',border:'#319c85',inner:'#e9fff5',ornament:'#267d6a',decor:['✈','☀','⌖','✦']},
  party:{bg:'#24203f',border:'#df55ff',inner:'#39305c',ornament:'#ffe45c',decor:['✦','★','✦','★']},
  floral:{bg:'#f8d7e8',border:'#aa6eaa',inner:'#fff0f7',ornament:'#4d9b6b',decor:['❀','✿','❀','✿']},
  minimal:{bg:'#f5f0e5',border:'#777064',inner:'#fffdf7',ornament:'#555',decor:['○','○','○','○']},
  festive:{bg:'#b8e4ba',border:'#d45252',inner:'#fff0c2',ornament:'#a33b3b',decor:['✧','★','✧','★']}
};
function values(){return Object.fromEntries(controls.map(k=>[k,+document.getElementById(k).value]));}
function apply(){const v=values();controls.forEach(k=>document.getElementById(k+'Val').textContent=v[k]+(k==='warmth'?'':'%'));const warm=v.warmth;let sepia=Math.max(0,warm)/100, hue=warm<0?`hue-rotate(${Math.abs(warm)*.25}deg)`:'';photo.style.filter=`brightness(${v.brightness}%) contrast(${v.contrast}%) saturate(${v.saturation}%) sepia(${sepia}) ${hue}`;if(sketchMode&&originalImage?.complete)renderSketch(originalImage,1200);}
function enable(on){['beforeBtn','resetBtn','downloadBtn'].forEach(id=>document.getElementById(id).disabled=!on);}
fileInput.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!/^image\/(jpeg|png|webp)$/.test(f.type)){alert('Please choose a JPG, PNG or WebP image.');return;}if(originalUrl)URL.revokeObjectURL(originalUrl);originalUrl=URL.createObjectURL(f);originalImage=new Image();originalImage.onload=()=>{photo.onload=()=>{photo.onload=null;frameCanvas.hidden=false;document.querySelector('.empty').hidden=true;statusText.textContent=`${f.name} · ${Math.round(f.size/1024)} KB`;enable(true);reset();};photo.src=originalUrl;};originalImage.src=originalUrl;});
function reset(){controls.forEach(k=>document.getElementById(k).value=defaults[k]);sketchMode=false;document.querySelectorAll('.preset').forEach(b=>b.classList.toggle('active',b.dataset.preset==='original'));setFrame('none');if(originalUrl)photo.src=originalUrl;apply();}
controls.forEach(k=>document.getElementById(k).addEventListener('input',()=>{document.querySelectorAll('.preset').forEach(b=>b.classList.remove('active'));apply();}));
document.querySelectorAll('.preset').forEach(btn=>btn.addEventListener('click',()=>{const p=btn.dataset.preset;const sets={original:defaults,portrait:{brightness:108,contrast:106,saturation:108,warmth:8},studio:{brightness:105,contrast:118,saturation:92,warmth:0},warm:{brightness:105,contrast:105,saturation:115,warmth:28},mono:{brightness:105,contrast:115,saturation:0,warmth:0},sketch:defaults};Object.entries(sets[p]).forEach(([k,v])=>document.getElementById(k).value=v);sketchMode=p==='sketch';if(originalUrl)photo.src=originalUrl;document.querySelectorAll('.preset').forEach(b=>b.classList.toggle('active',b===btn));apply();}));
function setFrame(frame){
  currentFrame=frame;
  frameCanvas.className='frame-canvas'+(frame==='none'?'':` frame-${frame}`);
  frameDecor.replaceChildren();
  const design=frames[frame];
  if(design){
    frameCanvas.style.setProperty('--frame-bg',design.bg);
    frameCanvas.style.setProperty('--frame-border',design.border);
    frameCanvas.style.setProperty('--frame-inner',design.inner);
    frameCanvas.style.setProperty('--frame-ornament',design.ornament);
    design.decor.forEach(text=>{const ornament=document.createElement('span');ornament.textContent=text;frameDecor.append(ornament);});
  }
  document.querySelectorAll('.frame-option').forEach(b=>b.classList.toggle('active',b.dataset.frame===frame));
  if(originalImage?.naturalWidth){
    const frameName=frame==='none'?'No frame':frame[0].toUpperCase()+frame.slice(1)+' frame';
    statusText.textContent=`${frameName} · ${originalImage.naturalWidth} × ${originalImage.naturalHeight}`;
  }
}
document.querySelectorAll('.frame-option').forEach(btn=>btn.addEventListener('click',()=>setFrame(btn.dataset.frame)));
document.getElementById('resetBtn').addEventListener('click',reset);
const before=document.getElementById('beforeBtn');before.addEventListener('pointerdown',()=>photo.style.filter='none');['pointerup','pointerleave','pointercancel'].forEach(ev=>before.addEventListener(ev,apply));
function coverDraw(ctx,image,x,y,w,h){const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight),sw=w/scale,sh=h/scale,sx=(image.naturalWidth-sw)/2,sy=(image.naturalHeight-sh)/2;ctx.drawImage(image,sx,sy,sw,sh,x,y,w,h);}
function makeSketch(image,maxSize=1600){
  const scale=Math.min(1,maxSize/Math.max(image.naturalWidth,image.naturalHeight));
  const canvas=document.createElement('canvas');
  canvas.width=Math.max(1,Math.round(image.naturalWidth*scale));
  canvas.height=Math.max(1,Math.round(image.naturalHeight*scale));
  const ctx=canvas.getContext('2d',{willReadFrequently:true});
  ctx.drawImage(image,0,0,canvas.width,canvas.height);
  const {data,width,height}=ctx.getImageData(0,0,canvas.width,canvas.height);
  const gray=new Uint8ClampedArray(width*height);
  for(let i=0,p=0;i<data.length;i+=4,p++)gray[p]=.299*data[i]+.587*data[i+1]+.114*data[i+2];
  const sketch=ctx.createImageData(width,height);
  for(let i=0;i<sketch.data.length;i+=4){sketch.data[i]=255;sketch.data[i+1]=255;sketch.data[i+2]=255;sketch.data[i+3]=255;}
  for(let y=1;y<height-1;y++)for(let x=1;x<width-1;x++){
    const p=y*width+x;
    const gx=-gray[p-width-1]+gray[p-width+1]-2*gray[p-1]+2*gray[p+1]-gray[p+width-1]+gray[p+width+1];
    const gy=-gray[p-width-1]-2*gray[p-width]-gray[p-width+1]+gray[p+width-1]+2*gray[p+width]+gray[p+width+1];
    const shade=255-Math.min(255,Math.hypot(gx,gy)*1.5);
    const i=p*4;sketch.data[i]=shade;sketch.data[i+1]=shade;sketch.data[i+2]=shade;sketch.data[i+3]=255;
  }
  ctx.putImageData(sketch,0,0);
  return canvas;
}
function renderSketch(image,maxSize){photo.src=makeSketch(image,maxSize).toDataURL('image/png');}
function drawFrame(ctx,design){
  ctx.fillStyle=design.bg;ctx.fillRect(0,0,1200,1200);
  ctx.fillStyle=design.border;ctx.fillRect(54,54,1092,1092);
  ctx.fillStyle=design.inner;ctx.fillRect(68,68,1064,1064);
  ctx.fillStyle=design.ornament;ctx.font='bold 60px sans-serif';
  const positions=[[28,82],[1090,82],[28,1170],[1070,1170]];
  design.decor.forEach((text,i)=>ctx.fillText(text,...positions[i]));
}
document.getElementById('downloadBtn').addEventListener('click',()=>{
  if(!originalImage?.naturalWidth)return;
  const design=frames[currentFrame],canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
  const v=values(),filter=`brightness(${v.brightness}%) contrast(${v.contrast}%) saturate(${v.saturation}%) sepia(${Math.max(0,v.warmth)/100}) ${v.warmth<0?`hue-rotate(${Math.abs(v.warmth)*.25}deg)`:''}`;
  if(!design){
    if(sketchMode){const sketch=makeSketch(originalImage,2400);canvas.width=sketch.width;canvas.height=sketch.height;ctx.filter=filter;ctx.drawImage(sketch,0,0);}
    else{canvas.width=originalImage.naturalWidth;canvas.height=originalImage.naturalHeight;ctx.filter=filter;ctx.drawImage(originalImage,0,0);}
  }else{
    canvas.width=1200;canvas.height=1200;drawFrame(ctx,design);ctx.save();ctx.beginPath();ctx.rect(82,82,1036,1036);ctx.clip();ctx.filter=filter;
    if(sketchMode){const sketch=makeSketch(originalImage,1200);coverDraw(ctx,sketch,82,82,1036,1036);}
    else coverDraw(ctx,originalImage,82,82,1036,1036);
    ctx.restore();
  }
  canvas.toBlob(blob=>{if(!blob){alert('Could not export this image. Please try again.');return;}const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=`propic-studio-${currentFrame==='none'?'photo':currentFrame+'-frame'}${sketchMode?'-sketch':''}.png`;a.click();URL.revokeObjectURL(url);},'image/png');
});
