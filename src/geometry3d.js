'use strict';
function geometry(){
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>scale(a,1/(Math.hypot(...a)||1));
 function camera(target,azimuth,elevation,distance){elevation=Math.max(.12,Math.min(1.45,elevation));distance=Math.max(50,distance);const eye=add(target,[Math.cos(azimuth)*Math.cos(elevation)*distance,Math.sin(azimuth)*Math.cos(elevation)*distance,Math.sin(elevation)*distance]);const forward=unit(sub(target,eye)),right=unit(cross(forward,[0,0,1])),up=unit(cross(right,forward));return {eye,forward,right,up};}
 function cameraPoint(p,c){const d=sub(p,c.eye);return [dot(d,c.right),dot(d,c.up),dot(d,c.forward)];}
 function clip(points,near=5){const out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],ina=a[2]>=near,inb=b[2]>=near;if(ina)out.push(a);if(ina!==inb){const t=(near-a[2])/(b[2]-a[2]);out.push(add(a,scale(sub(b,a),t)));}}return out;}
 function project(p,width,height,focal){return [width/2+p[0]*focal/p[2],height/2-p[1]*focal/p[2]];}
 function cube(o){const x=o.x,y=o.y,z=o.z??0,s=o.size,h=o.kind==="coin"?Math.max(4,s/4):s;const v=[[x,y,z],[x+s,y,z],[x+s,y+s,z],[x,y+s,z],[x,y,z+h],[x+s,y,z+h],[x+s,y+s,z+h],[x,y+s,z+h]];return [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map((indices,i)=>({points:indices.map(n=>v[n]),color:o.color,shade:[.45,1,.65,.82,.72,.56][i]}));}
 function faces(objects,c,width,height){const focal=Math.min(width,height)*1.1;return objects.flatMap(cube).map(f=>{const points=clip(f.points.map(p=>cameraPoint(p,c)));if(points.length<3)return null;return {color:f.color,shade:f.shade,depth:points.reduce((s,p)=>s+p[2],0)/points.length,points:points.map(p=>project(p,width,height,focal))};}).filter(Boolean).sort((a,b)=>b.depth-a.depth);}
 return {camera,cameraPoint,clip,project,cube,faces};
}
const infinityGeometry=geometry();
if(typeof module!=='undefined')module.exports=infinityGeometry;
