const fileInput=document.querySelector('#fileInput'),photo=document.querySelector('#photo'),preview=document.querySelector('#preview'),statusText=document.querySelector('#status');
const frameCanvas=document.querySelector('#frameCanvas'),frameDecor=document.querySelector('#frameDecor');
const controls=['brightness','contrast','saturation','warmth'];let originalUrl=null,originalImage=null,currentFrame='none',sketchMode=false,sketchStyle='pencil';
const outputScale=document.querySelector('#outputScale'),outputQuality=document.querySelector('#outputQuality'),outputFormat=document.querySelector('#outputFormat'),outputDimensions=document.querySelector('#outputDimensions');
const sketchStyles=document.querySelector('#sketchStyles');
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
function apply(){const v=values();controls.forEach(k=>document.getElementById(k+'Val').textContent=v[k]+(k==='warmth'?'':'%'));const warm=v.warmth;let sepia=Math.max(0,warm)/100, hue=warm<0?`hue-rotate(${Math.abs(warm)*.25}deg)`:'';photo.style.filter=`brightness(${v.brightness}%) contrast(${v.contrast}%) saturate(${v.saturation}%) sepia(${sepia}) ${hue}`;if(sketchMode&&originalImage?.complete)renderSketch(originalImage,1200,sketchStyle);}
function enable(on){['beforeBtn','resetBtn','downloadBtn'].forEach(id=>document.getElementById(id).disabled=!on);}
function fitFrameCanvas(){
  if(currentFrame==='none'||!originalImage?.naturalWidth){frameCanvas.style.removeProperty('width');frameCanvas.style.removeProperty('height');return;}
  const style=getComputedStyle(frameCanvas);
  const extraWidth=parseFloat(style.paddingLeft)+parseFloat(style.paddingRight)+parseFloat(style.borderLeftWidth)+parseFloat(style.borderRightWidth);
  const extraHeight=parseFloat(style.paddingTop)+parseFloat(style.paddingBottom)+parseFloat(style.borderTopWidth)+parseFloat(style.borderBottomWidth);
  const maxWidth=Math.min(420,preview.clientWidth*.78),maxHeight=Math.min(390,preview.clientHeight*.88);
  const innerWidth=Math.min(maxWidth-extraWidth,(maxHeight-extraHeight)*originalImage.naturalWidth/originalImage.naturalHeight);
  const innerHeight=innerWidth*originalImage.naturalHeight/originalImage.naturalWidth;
  frameCanvas.style.width=`${innerWidth+extraWidth}px`;
  frameCanvas.style.height=`${innerHeight+extraHeight}px`;
}
function updateOutputOptions(){
  const scale=+outputScale.value/100;
  document.querySelector('#outputScaleVal').textContent=outputScale.value+'%';
  document.querySelector('#outputQualityVal').textContent=outputQuality.value+'%';
  outputQuality.disabled=outputFormat.value==='image/png';
  if(!originalImage?.naturalWidth){outputDimensions.textContent='Output dimensions: upload a photo';return;}
  const base=currentFrame==='none'?originalImage.naturalWidth:1200;
  const width=Math.round(base*scale);
  const height=Math.round((currentFrame==='none'?originalImage.naturalHeight:1200)*scale);
  outputDimensions.textContent=`Output dimensions: ${width} × ${height}px`;
}
fileInput.addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!/^image\/(jpeg|png|webp)$/.test(f.type)){alert('Please choose a JPG, PNG or WebP image.');return;}if(originalUrl)URL.revokeObjectURL(originalUrl);originalUrl=URL.createObjectURL(f);originalImage=new Image();originalImage.onload=()=>{photo.onload=()=>{photo.onload=null;frameCanvas.hidden=false;document.querySelector('.empty').hidden=true;statusText.textContent=`${f.name} · ${Math.round(f.size/1024)} KB`;enable(true);reset();};photo.src=originalUrl;};originalImage.src=originalUrl;});
function reset(){controls.forEach(k=>document.getElementById(k).value=defaults[k]);sketchMode=false;sketchStyle='pencil';sketchStyles.hidden=true;document.querySelectorAll('[data-sketch-style]').forEach(b=>b.classList.toggle('active',b.dataset.sketchStyle==='pencil'));document.querySelectorAll('[data-preset]').forEach(b=>b.classList.toggle('active',b.dataset.preset==='original'));setFrame('none');if(originalUrl)photo.src=originalUrl;apply();}
controls.forEach(k=>document.getElementById(k).addEventListener('input',()=>{document.querySelectorAll('[data-preset]').forEach(b=>b.classList.remove('active'));apply();}));
document.querySelectorAll('[data-preset]').forEach(btn=>btn.addEventListener('click',()=>{const p=btn.dataset.preset;const sets={original:defaults,portrait:{brightness:108,contrast:106,saturation:108,warmth:8},studio:{brightness:105,contrast:118,saturation:92,warmth:0},warm:{brightness:105,contrast:105,saturation:115,warmth:28},mono:{brightness:105,contrast:115,saturation:0,warmth:0},sketch:defaults};Object.entries(sets[p]).forEach(([k,v])=>document.getElementById(k).value=v);sketchMode=p==='sketch';sketchStyles.hidden=!sketchMode;if(p==='sketch'){sketchStyle='pencil';document.querySelectorAll('[data-sketch-style]').forEach(b=>b.classList.toggle('active',b.dataset.sketchStyle==='pencil'));}if(originalUrl)photo.src=originalUrl;document.querySelectorAll('[data-preset]').forEach(b=>b.classList.toggle('active',b===btn));apply();}));
document.querySelectorAll('[data-sketch-style]').forEach(btn=>btn.addEventListener('click',()=>{sketchStyle=btn.dataset.sketchStyle;sketchMode=true;sketchStyles.hidden=false;document.querySelectorAll('[data-sketch-style]').forEach(b=>b.classList.toggle('active',b===btn));document.querySelectorAll('[data-preset]').forEach(b=>b.classList.toggle('active',b.dataset.preset==='sketch'));if(originalUrl)photo.src=originalUrl;apply();}));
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
  fitFrameCanvas();
  document.querySelectorAll('.frame-option').forEach(b=>b.classList.toggle('active',b.dataset.frame===frame));
  if(originalImage?.naturalWidth){
    const frameName=frame==='none'?'No frame':frame[0].toUpperCase()+frame.slice(1)+' frame';
    statusText.textContent=`${frameName} · ${originalImage.naturalWidth} × ${originalImage.naturalHeight}`;
  }
  updateOutputOptions();
}
document.querySelectorAll('.frame-option').forEach(btn=>btn.addEventListener('click',()=>setFrame(btn.dataset.frame)));
window.addEventListener('resize',fitFrameCanvas);
outputScale.addEventListener('input',updateOutputOptions);
outputQuality.addEventListener('input',updateOutputOptions);
outputFormat.addEventListener('change',updateOutputOptions);
document.getElementById('resetBtn').addEventListener('click',reset);
const before=document.getElementById('beforeBtn');before.addEventListener('pointerdown',()=>photo.style.filter='none');['pointerup','pointerleave','pointercancel'].forEach(ev=>before.addEventListener(ev,apply));
function containDraw(ctx,image,x,y,w,h){const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight),drawWidth=image.naturalWidth*scale,drawHeight=image.naturalHeight*scale;ctx.drawImage(image,x+(w-drawWidth)/2,y+(h-drawHeight)/2,drawWidth,drawHeight);}
function makeSketch(image,maxSize=1600,style='pencil'){
  const scale=Math.min(1,maxSize/Math.max(image.naturalWidth,image.naturalHeight));
  const width=Math.max(1,Math.round(image.naturalWidth*scale)),height=Math.max(1,Math.round(image.naturalHeight*scale));
  const sourceCanvas=document.createElement('canvas');sourceCanvas.width=width;sourceCanvas.height=height;
  const sourceCtx=sourceCanvas.getContext('2d',{willReadFrequently:true});
  sourceCtx.filter='grayscale(1) contrast(1.08)';
  sourceCtx.drawImage(image,0,0,width,height);
  const {data}=sourceCtx.getImageData(0,0,width,height);
  const gray=new Uint8ClampedArray(width*height);
  for(let i=0,p=0;i<data.length;i+=4,p++)gray[p]=.299*data[i]+.587*data[i+1]+.114*data[i+2];
  const invertedCanvas=document.createElement('canvas');invertedCanvas.width=width;invertedCanvas.height=height;
  const invertedCtx=invertedCanvas.getContext('2d');
  const inverted=invertedCtx.createImageData(width,height);
  for(let p=0,i=0;p<gray.length;p++,i+=4){const value=255-gray[p];inverted.data[i]=value;inverted.data[i+1]=value;inverted.data[i+2]=value;inverted.data[i+3]=255;}
  invertedCtx.putImageData(inverted,0,0);
  const blurCanvas=document.createElement('canvas');blurCanvas.width=width;blurCanvas.height=height;
  const blurCtx=blurCanvas.getContext('2d',{willReadFrequently:true});
  blurCtx.filter=`blur(${Math.max(1,Math.round(Math.max(width,height)*.006))}px)`;
  blurCtx.drawImage(invertedCanvas,0,0);
  const blurred=blurCtx.getImageData(0,0,width,height).data;
  const resultCanvas=document.createElement('canvas');resultCanvas.width=width;resultCanvas.height=height;
  const resultCtx=resultCanvas.getContext('2d');
  const sketch=resultCtx.createImageData(width,height);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const p=y*width+x;
    let shade=gray[p]*255/Math.max(1,255-blurred[p*4]);
    if(x>0&&x<width-1&&y>0&&y<height-1){
      const gx=-gray[p-width-1]+gray[p-width+1]-2*gray[p-1]+2*gray[p+1]-gray[p+width-1]+gray[p+width+1];
      const gy=-gray[p-width-1]-2*gray[p-width]-gray[p-width+1]+gray[p+width-1]+2*gray[p+width]+gray[p+width+1];
      const strength=style==='handmade'?Math.min(245,Math.hypot(gx,gy)*.7):Math.min(215,Math.hypot(gx,gy)*.52);
      shade=Math.min(shade,255-strength);
    }
    shade=255-Math.pow((255-Math.min(255,shade))/255,style==='handmade'?.42:.52)*255;
    if(style==='handmade'){
      const graphite=255-shade;
      const hatch=((x+y+(x*y)%5)%10<2&&graphite>75)||((x-y+(x+y)%3+height*8)%13<2&&graphite>140);
      const grain=((x*17+y*31)%9)-4;
      shade=Math.max(0,shade-(hatch?Math.min(34,graphite*.16):0)+grain);
    }
    const i=p*4;sketch.data[i]=Math.min(255,shade+4);sketch.data[i+1]=Math.min(255,shade+2);sketch.data[i+2]=Math.max(0,shade-5);sketch.data[i+3]=255;
  }
  resultCtx.putImageData(sketch,0,0);
  return resultCanvas;
}
function renderSketch(image,maxSize,style){photo.src=makeSketch(image,maxSize,style).toDataURL('image/png');}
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
  const design=frames[currentFrame],canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),scale=+outputScale.value/100;
  const baseSize=design?1200:originalImage.naturalWidth;
  canvas.width=Math.max(1,Math.round(baseSize*scale));
  canvas.height=Math.max(1,Math.round((design?1200:originalImage.naturalHeight)*scale));
  const v=values(),filter=`brightness(${v.brightness}%) contrast(${v.contrast}%) saturate(${v.saturation}%) sepia(${Math.max(0,v.warmth)/100}) ${v.warmth<0?`hue-rotate(${Math.abs(v.warmth)*.25}deg)`:''}`;
  if(outputFormat.value!=='image/png'){ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);}
  if(!design){
    ctx.filter=filter;
    if(sketchMode){const sketch=makeSketch(originalImage,Math.max(canvas.width,canvas.height),sketchStyle);ctx.drawImage(sketch,0,0,canvas.width,canvas.height);}
    else ctx.drawImage(originalImage,0,0,canvas.width,canvas.height);
  }else{
    ctx.scale(scale,scale);drawFrame(ctx,design);ctx.save();ctx.beginPath();ctx.rect(82,82,1036,1036);ctx.clip();ctx.filter=filter;
    if(sketchMode){const sketch=makeSketch(originalImage,1200,sketchStyle);containDraw(ctx,sketch,82,82,1036,1036);}
    else containDraw(ctx,originalImage,82,82,1036,1036);
    ctx.restore();
  }
  const format=outputFormat.value,quality=+outputQuality.value/100;
  canvas.toBlob(blob=>{if(!blob){alert('Could not export this image. Please try again.');return;}const extensions={'image/jpeg':'jpg','image/webp':'webp','image/png':'png'},extension=extensions[blob.type]||'png';const a=document.createElement('a'),url=URL.createObjectURL(blob);a.href=url;a.download=`propic-studio-${currentFrame==='none'?'photo':currentFrame+'-frame'}${sketchMode?'-'+sketchStyle:''}.${extension}`;a.click();URL.revokeObjectURL(url);},format,quality);
});
