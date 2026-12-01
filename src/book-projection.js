// Map one readable DOM rectangle onto a projected physical page, including browser zoom.
export function quadMatrix(points,width,height){
 const [p0,p1,p2,p3]=points;
 const dx1=p1.x-p2.x,dx2=p3.x-p2.x,dx3=p0.x-p1.x+p2.x-p3.x;
 const dy1=p1.y-p2.y,dy2=p3.y-p2.y,dy3=p0.y-p1.y+p2.y-p3.y;
 const denominator=dx1*dy2-dx2*dy1;
 let g=0,h=0;
 if(Math.abs(dx3)+Math.abs(dy3)>1e-7&&Math.abs(denominator)>1e-8){g=(dx3*dy2-dx2*dy3)/denominator;h=(dx1*dy3-dx3*dy1)/denominator;}
 const a=p1.x-p0.x+g*p1.x,b=p3.x-p0.x+h*p3.x,d=p1.y-p0.y+g*p1.y,e=p3.y-p0.y+h*p3.y;
 return [a/width,d/width,0,g/width,b/height,e/height,0,h/height,0,0,1,0,p0.x,p0.y,0,1];
}

export function unprojectPoint(matrix,x,y){
 const a=matrix[0]-x*matrix[3],b=matrix[4]-x*matrix[7],c=x-matrix[12];
 const d=matrix[1]-y*matrix[3],e=matrix[5]-y*matrix[7],f=y-matrix[13],det=a*e-b*d;
 return Math.abs(det)<1e-10?null:{x:(c*e-b*f)/det,y:(a*f-c*d)/det};
}
