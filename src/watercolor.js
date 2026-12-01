// Local-only watercolor rendering. Pixels are processed in this browser and never uploaded.

const clamp=(value,min,max)=>value<min?min:value>max?max:value;

function blurHorizontal(source,target,width,height,radius){
 const span=radius*2+1;
 for(let y=0;y<height;y++){
  const row=y*width*4;
  let red=0,green=0,blue=0;
  for(let offset=-radius;offset<=radius;offset++){
   const index=row+clamp(offset,0,width-1)*4;
   red+=source[index];green+=source[index+1];blue+=source[index+2];
  }
  for(let x=0;x<width;x++){
   const index=row+x*4;
   target[index]=red/span;target[index+1]=green/span;target[index+2]=blue/span;target[index+3]=source[index+3];
   const add=row+clamp(x+radius+1,0,width-1)*4,subtract=row+clamp(x-radius,0,width-1)*4;
   red+=source[add]-source[subtract];green+=source[add+1]-source[subtract+1];blue+=source[add+2]-source[subtract+2];
  }
 }
}

function blurVertical(source,target,width,height,radius){
 const span=radius*2+1,stride=width*4;
 for(let x=0;x<width;x++){
  const column=x*4;
  let red=0,green=0,blue=0;
  for(let offset=-radius;offset<=radius;offset++){
   const index=column+clamp(offset,0,height-1)*stride;
   red+=source[index];green+=source[index+1];blue+=source[index+2];
  }
  for(let y=0;y<height;y++){
   const index=column+y*stride;
   target[index]=red/span;target[index+1]=green/span;target[index+2]=blue/span;target[index+3]=source[index+3];
   const add=column+clamp(y+radius+1,0,height-1)*stride,subtract=column+clamp(y-radius,0,height-1)*stride;
   red+=source[add]-source[subtract];green+=source[add+1]-source[subtract+1];blue+=source[add+2]-source[subtract+2];
  }
 }
}

export function boxBlur(data,width,height,radius,passes=2){
 const source=new Uint8ClampedArray(data),scratch=new Uint8ClampedArray(data.length);
 for(let pass=0;pass<passes;pass++){
  blurHorizontal(source,scratch,width,height,radius);
  blurVertical(scratch,source,width,height,radius);
 }
 return source;
}

function sobel(luminance,width,height){
 const edges=new Float32Array(width*height);
 for(let y=1;y<height-1;y++){
  for(let x=1;x<width-1;x++){
   const top=(y-1)*width+x,bottom=(y+1)*width+x,left=y*width+x-1,right=y*width+x+1;
   const topLeft=luminance[top-1],topCentre=luminance[top],topRight=luminance[top+1];
   const midLeft=luminance[left],midRight=luminance[right];
   const bottomLeft=luminance[bottom-1],bottomCentre=luminance[bottom],bottomRight=luminance[bottom+1];
   const gradientX=-topLeft-2*midLeft-bottomLeft+topRight+2*midRight+bottomRight;
   const gradientY=-topLeft-2*topCentre-topRight+bottomLeft+2*bottomCentre+bottomRight;
   edges[y*width+x]=Math.sqrt(gradientX*gradientX+gradientY*gradientY);
  }
 }
 return edges;
}

function grain(x,y){
 let value=Math.imul(x+17,y+131)^Math.imul(x,y+7);
 value^=value>>>13;
 return ((value&1023)/1023-.5)*2;
}

const WASH_LEVELS=8;
function wash(value){
 const step=255/(WASH_LEVELS-1),scaled=value/step,base=Math.floor(scaled),t=scaled-base;
 return (base+t*t*(3-2*t))*step;
}

/** Washes the photo into flat pigment pools, repaints the paper margin, and inks only strong contours. */
export function watercolorizePixels(data,width,height){
 const radius=Math.max(3,Math.round(Math.min(width,height)/120));
 const softened=boxBlur(data,width,height,radius,2);
 const contour=boxBlur(data,width,height,2,1),luminance=new Float32Array(width*height);
 for(let pixel=0;pixel<luminance.length;pixel++){
  const index=pixel*4;
  luminance[pixel]=contour[index]*.299+contour[index+1]*.587+contour[index+2]*.114;
 }
 const edges=sobel(luminance,width,height);
 const paper=[249,243,230],ink=[92,74,66];
 for(let y=0;y<height;y++){
  for(let x=0;x<width;x++){
   const pixel=y*width+x,index=pixel*4;
   let red=data[index]*.15+softened[index]*.85;
   let green=data[index+1]*.15+softened[index+1]*.85;
   let blue=data[index+2]*.15+softened[index+2]*.85;
   red=red*.84+paper[0]*.16;green=green*.84+paper[1]*.16;blue=blue*.84+paper[2]*.16;
   const grey=red*.299+green*.587+blue*.114;
   red=grey+(red-grey)*.94;green=grey+(green-grey)*.94;blue=grey+(blue-grey)*.94;
   const level=clamp(grey,0,255),painted=wash(level),ratio=level>1?painted/level:1;
   red*=ratio;green*=ratio;blue*=ratio;
   const dx=(x/width-.5)*2,dy=(y/height-.5)*2;
   const margin=clamp((Math.sqrt(dx*dx+dy*dy)/1.414-.6)/.4,0,1)*.14;
   red=red*(1-margin)+paper[0]*margin;green=green*(1-margin)+paper[1]*margin;blue=blue*(1-margin)+paper[2]*margin;
   const edge=Math.pow(clamp((edges[pixel]-80)/420,0,1),1.25)*.44;
   const noise=grain(x,y)*(3+margin*3)+grain(x>>2,y>>2)*2.4;
   data[index]=clamp(red*(1-edge)+ink[0]*edge+noise,0,255);
   data[index+1]=clamp(green*(1-edge)+ink[1]*edge+noise,0,255);
   data[index+2]=clamp(blue*(1-edge)+ink[2]*edge+noise,0,255);
  }
 }
 return data;
}
