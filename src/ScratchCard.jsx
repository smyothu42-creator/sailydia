import {useEffect,useRef,useState} from 'react';
import {SCRATCH_TOPICS} from './scratch-notes.js';
import {HEART_PATH,coveredSamples,erasedFraction} from './scratch-geometry.js';
import {unprojectPoint} from './book-projection.js';

const SCRATCH_DONE=.5;

function paintCover(canvas,rect,label){
 if(!rect.width||!rect.height)return;
 const dpr=Math.min(devicePixelRatio||1,2),width=rect.width,height=rect.height;
 canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
 const ctx=canvas.getContext('2d',{willReadFrequently:true});
 if(!ctx)return;
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.clearRect(0,0,width,height);
 ctx.save();ctx.scale(width/100,height/100);ctx.clip(new Path2D(HEART_PATH));ctx.setTransform(dpr,0,0,dpr,0,0);
 const paper=ctx.createLinearGradient(0,0,width,height);
 paper.addColorStop(0,'#b4a8a0');paper.addColorStop(.55,'#9c918a');paper.addColorStop(1,'#7d736e');
 ctx.fillStyle=paper;ctx.fillRect(0,0,width,height);
 ctx.lineCap='round';
 const strokes=Math.min(1600,Math.round(width*height/64));
 for(let i=0;i<strokes;i++){
  const x=Math.random()*width,y=Math.random()*height,length=14+Math.random()*54,angle=-1+(Math.random()-.5)*.16;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(angle)*length,y+Math.sin(angle)*length);
  ctx.strokeStyle=`rgba(58,52,48,${.028+Math.random()*.095})`;
  ctx.lineWidth=.4+Math.random()*1.1;ctx.stroke();
 }
 for(let i=0;i<strokes*.24;i++){
  const x=Math.random()*width,y=Math.random()*height,length=10+Math.random()*30,angle=.62+(Math.random()-.5)*.2;
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.cos(angle)*length,y+Math.sin(angle)*length);
  ctx.strokeStyle=`rgba(52,46,42,${.02+Math.random()*.07})`;
  ctx.lineWidth=.4+Math.random()*.8;ctx.stroke();
 }
 const vignette=ctx.createRadialGradient(width/2,height/2,Math.min(width,height)*.18,width/2,height/2,Math.max(width,height)*.74);
 vignette.addColorStop(0,'rgba(58,50,45,0)');vignette.addColorStop(1,'rgba(48,41,36,.24)');
 ctx.fillStyle=vignette;ctx.fillRect(0,0,width,height);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff6e9';
 ctx.font=`500 ${Math.max(12,Math.min(17,width*.05))}px "Myanmar MN","Myanmar Text",serif`;
 ctx.fillText(label,width/2,height*.33,width*.72);
 ctx.font=`400 ${Math.max(11,Math.min(15,width*.044))}px "Myanmar MN","Myanmar Text",serif`;
 ctx.fillText('ခြစ်ကြည့်ပါ',width/2,height*.49,width*.6);
 ctx.restore();
 return coveredSamples(ctx.getImageData(0,0,canvas.width,canvas.height).data,canvas.width,canvas.height);
}

function paintLetter(canvas,rect,topic,story){
 const dpr=Math.min(devicePixelRatio||1,2),w=rect.width,h=rect.height;canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 const ctx=canvas.getContext('2d');ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
 ctx.save();ctx.scale(w/100,h/100);ctx.fillStyle='#f3e0dc';ctx.fill(new Path2D(HEART_PATH));ctx.strokeStyle='#bc9094';ctx.lineWidth=.4;ctx.stroke(new Path2D(HEART_PATH));ctx.restore();
 const probe=document.createElement('canvas').getContext('2d'),path=new Path2D(HEART_PATH);
 const clusters=Array.from(new Intl.Segmenter('my',{granularity:'grapheme'}).segment(topic.body),entry=>entry.segment);
 let lines=[],font=21,complete=false;
 for(;font>=11;font--){
  ctx.font=`400 ${font}px "Myanmar MN","Myanmar Text",serif`;lines=[];let cursor=0;
  for(let y=h*.34;y+font*1.65<h*.84&&cursor<clusters.length;y+=font*1.8){
   let left=50;for(let x=8;x<50;x+=.5)if(probe.isPointInPath(path,x,y/h*100)&&probe.isPointInPath(path,x,(y+font*1.4)/h*100)){left=x+4;break;}
   const width=w*(100-2*left)/100;if(width<font)continue;
   let text='';while(cursor<clusters.length&&ctx.measureText(text+clusters[cursor]).width<=width){text+=clusters[cursor++];}
   if(text)lines.push({text:text.trim(),x:w*left/100,y});
  }
  if(cursor===clusters.length){complete=true;break;}
 }
 ctx.fillStyle='#61464c';ctx.textAlign='center';ctx.textBaseline='top';ctx.font='500 17px "Myanmar MN","Myanmar Text",serif';ctx.fillText(`${story.nameB} အတွက်၊`,w/2,h*.26,w*.62);
 ctx.font=`400 ${Math.max(font,11)}px "Myanmar MN","Myanmar Text",serif`;ctx.textAlign='left';for(const line of lines)ctx.fillText(line.text,line.x,line.y);
 canvas.dataset.letterComplete=String(complete);canvas.dataset.letterFont=String(Math.max(font,11));
 ctx.textAlign='center';ctx.font='13px "Myanmar MN","Myanmar Text",serif';ctx.fillText(`— ${story.nameA}`,w/2,h*.85,w*.22);
}

function erase(layer,from,to){
 const ctx=layer.getContext('2d');
 if(!ctx)return;
 const dpr=Math.min(devicePixelRatio||1,2);
 ctx.save();
 ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.globalCompositeOperation='destination-out';
 const radius=Math.max(10,Math.min(26,layer.clientWidth*.05));
 const distance=Math.hypot(to.x-from.x,to.y-from.y),steps=Math.max(1,Math.ceil(distance/(radius*.35)));
 for(let step=0;step<=steps;step++){
  const x=from.x+(to.x-from.x)*(step/steps),y=from.y+(to.y-from.y)*(step/steps);
  const brush=ctx.createRadialGradient(x,y,radius*.15,x,y,radius);
  brush.addColorStop(0,'rgba(0,0,0,1)');brush.addColorStop(.6,'rgba(0,0,0,.88)');brush.addColorStop(1,'rgba(0,0,0,0)');
  ctx.fillStyle=brush;
  ctx.beginPath();ctx.arc(x,y,radius,0,Math.PI*2);ctx.fill();
 }
 ctx.restore();
}

function clearedRatio(layer,samples){
 const ctx=layer.getContext('2d');return ctx?erasedFraction(ctx.getImageData(0,0,layer.width,layer.height).data,samples):0;
}

export function ScratchCard({story}){
 const [topic,setTopic]=useState(SCRATCH_TOPICS[0]);
 const stage=useRef(null),canvas=useRef(null),letterCanvas=useRef(null),paint=useRef(null),gesture=useRef(null);
 const revealedRef=useRef(false),coverage=useRef([]);
 const [revealed,setRevealed]=useState(false),[status,setStatus]=useState('');

 useEffect(()=>{
  const element=canvas.current,container=stage.current;
  if(!element||!container)return;
  let sized='';
  const repaint=()=>{
   const rect={width:container.clientWidth,height:container.clientHeight};
   if(!rect.width||!rect.height)return;
   paintLetter(letterCanvas.current,rect,topic,story);
   if(!revealedRef.current)coverage.current=paintCover(element,rect,topic.label)||[];
  };
  paint.current=repaint;
  const observer=new ResizeObserver(()=>{
   const key=`${container.clientWidth}:${container.clientHeight}`;
   if(key!==sized){sized=key;repaint();}
  });
  observer.observe(container);
  repaint();
  return ()=>{observer.disconnect();paint.current=null;};
 },[topic,revealed]);

 function pointOf(event){
  const layer=canvas.current,surface=layer.closest('.book-dom-surface'),host=layer.closest('.three-book-view');
  if(surface&&host){
   const transform=new DOMMatrix(getComputedStyle(surface).transform),matrix=Array.from(transform.toFloat64Array()),rect=host.getBoundingClientRect();
   const point=unprojectPoint(matrix,event.clientX-rect.left,event.clientY-rect.top);
   if(point){let x=0,y=0;for(let node=layer;node&&node!==surface;node=node.offsetParent){x+=node.offsetLeft;y+=node.offsetTop;}for(let node=layer.parentElement;node&&node!==surface;node=node.parentElement){x-=node.scrollLeft;y-=node.scrollTop;}return {x:point.x-x,y:point.y-y};}
  }
  const rect=layer.getBoundingClientRect();return {x:(event.clientX-rect.left)*layer.clientWidth/rect.width,y:(event.clientY-rect.top)*layer.clientHeight/rect.height};
 }
 function reveal(){
  if(revealedRef.current)return;
  revealedRef.current=true;
  setRevealed(true);
  setStatus(`${topic.label} ကတ်လေး ဖွင့်ပြီးပါပြီ။`);
 }
 function check(){
  const layer=canvas.current;
  if(layer&&!revealedRef.current&&clearedRatio(layer,coverage.current)>=SCRATCH_DONE)reveal();
 }
 function start(event){
  if(revealedRef.current||event.button!==0)return;
  event.preventDefault();event.stopPropagation();
  const layer=canvas.current,point=pointOf(event);
  gesture.current={last:point,lastCheck:performance.now()};
  try{layer.setPointerCapture(event.pointerId);}catch{}
  erase(layer,point,point);
 }
 function move(event){
  const drag=gesture.current;
  if(!drag||revealedRef.current)return;
  event.preventDefault();event.stopPropagation();
  const layer=canvas.current,point=pointOf(event);
  erase(layer,drag.last,point);
  drag.last=point;
  const now=performance.now();
  if(now-drag.lastCheck>220){drag.lastCheck=now;check();}
 }
 function end(event){
  if(!gesture.current)return;
  gesture.current=null;event.stopPropagation();
  try{canvas.current.releasePointerCapture(event.pointerId);}catch{}
  check();
 }
 function coverAgain(){
  revealedRef.current=false;
  setRevealed(false);
  setStatus(`${topic.label} ကတ်လေးကို ပြန်ဖုံးထားပြီးပါပြီ။ ခဲနဲ့ ထပ်ခြစ်ကြည့်ပါ။`);
  paint.current?.();
 }
 function chooseTopic(next){
  if(next===topic)return;
  gesture.current=null;
  revealedRef.current=false;
  setRevealed(false);
  setTopic(next);
  setStatus(`${next.label} ကတ်လေး။ ခဲနဲ့ ခြစ်ကြည့်ပါ။`);
 }
 return <div className="book-scratch">
  <div className="book-scratch-topics" role="group" aria-label="ခံစားချက်အလိုက် ဖတ်ဖို့ ကတ်တွေ">
   {SCRATCH_TOPICS.map(item=><button type="button" key={item.id} aria-pressed={item===topic} onClick={()=>chooseTopic(item)}>{item.label}</button>)}
  </div>
  <p className="book-scratch-hint">ကတ်ပေါ်က အသဲလေးကို ဖြည်းဖြည်း ခြစ်ကြည့်ပါ</p>
  <div className="book-scratch-stage" ref={stage} data-heart-revealed={revealed}>
   <canvas className="book-scratch-letter-canvas" ref={letterCanvas} aria-hidden="true"/>
   <canvas className={`book-scratch-canvas ${revealed?'is-open':''}`} ref={canvas} aria-hidden="true" data-scratch-surface="heart"
    onPointerDown={start} onPointerMove={move} onPointerUp={end} onPointerCancel={end} onContextMenu={event=>event.preventDefault()}/>
  </div>
  {revealed?<div className="book-accessible-title" role="region" aria-label={`${topic.label} စာလေး`}><h3>{topic.label}</h3><p>{topic.body}</p></div>:null}
  {topic.draft?<p className="book-scratch-draft">အသစ်ရေးထားသော မူကြမ်း</p>:null}
  <div className="book-scratch-actions">
   {revealed?<button type="button" onClick={coverAgain}>ပြန်ဖုံးမယ်</button>:<button type="button" onClick={reveal}>စာလေး ဖွင့်ဖတ်မယ်</button>}
  </div>
  <p className="book-scratch-status" role="status">{status}</p>
 </div>;
}
