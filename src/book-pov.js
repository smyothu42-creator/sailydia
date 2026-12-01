export function roomOverviewPose(aspect){
 const narrow=aspect<.8;
 return {position:[narrow?-2:8,18,narrow?106:48],target:narrow?[-3,-2,0]:[-1.5,-2,-1],fov:narrow?56:42};
}

export function approachPose(progress,destination,target,origin=[2.4,18,42],originTarget=[0,target[1],target[2]]){
 const t=Math.max(0,Math.min(1,progress)),e=t*t*t*(t*(t*6-15)+10),footfall=Math.sin(t*Math.PI)*Math.sin(t*Math.PI*8)*.055;
 return {
  position:[origin[0]*(1-e)+destination[0]*e,origin[1]+(destination[1]-origin[1])*e**4+footfall,origin[2]+(destination[2]-origin[2])*e],
  target:target.map((value,index)=>originTarget[index]+(value-originTarget[index])*e),
 };
}
