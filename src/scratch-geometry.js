export const HEART_PATH='M50 93 C42 86 6 62 6 34 C6 4 38 -1.5 50 21 C62 -1.5 94 4 94 34 C94 62 58 86 50 93 Z';

export function coveredSamples(data,width,height){
 const samples=[],step=Math.max(4,Math.round(Math.min(width,height)/70));
 for(let y=0;y<height;y+=step)for(let x=0;x<width;x+=step){const index=(y*width+x)*4+3;if(data[index]>=48)samples.push(index);}
 return samples;
}
export function erasedFraction(data,samples){
 return samples.length?samples.reduce((count,index)=>count+Number(data[index]<48),0)/samples.length:0;
}
