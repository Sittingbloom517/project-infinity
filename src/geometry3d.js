'use strict';
function geometry(){
 const add=(a,b)=>a.map((v,i)=>v+b[i]),sub=(a,b)=>a.map((v,i)=>v-b[i]),scale=(a,n)=>a.map(v=>v*n),dot=(a,b)=>a.reduce((n,v,i)=>n+v*b[i],0),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],unit=a=>scale(a,1/(Math.hypot(...a)||1));
 function camera(target,azimuth,elevation,distance){elevation=Math.max(.12,Math.min(1.45,elevation));distance=Math.max(50,distance);const eye=add(target,[Math.cos(azimuth)*Math.cos(elevation)*distance,Math.sin(azimuth)*Math.cos(elevation)*distance,Math.sin(elevation)*distance]);const forward=unit(sub(target,eye)),right=unit(cross(forward,[0,0,1])),up=unit(cross(right,forward));return {eye,forward,right,up};}
 function cameraPoint(p,c){const d=sub(p,c.eye);return [dot(d,c.right),dot(d,c.up),dot(d,c.forward)];}
 function clip(points,near=5){const out=[];for(let i=0;i<points.length;i++){const a=points[i],b=points[(i+1)%points.length],ina=a[2]>=near,inb=b[2]>=near;if(ina)out.push(a);if(ina!==inb){const t=(near-a[2])/(b[2]-a[2]);out.push(add(a,scale(sub(b,a),t)));}}return out;}
 function project(p,width,height,focal){return [width/2+p[0]*focal/p[2],height/2-p[1]*focal/p[2]];}
 function cube(o){const x=o.x,y=o.y,z=o.z??0,s=o.size,h=o.kind==="coin"?Math.max(4,s/4):s;const v=[[x,y,z],[x+s,y,z],[x+s,y+s,z],[x,y+s,z],[x,y,z+h],[x+s,y,z+h],[x+s,y+s,z+h],[x,y+s,z+h]];return [[0,3,2,1],[4,5,6,7],[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7]].map((indices,i)=>({points:indices.map(n=>v[n]),color:o.color,shade:[.45,1,.65,.82,.72,.56][i]}));}
 function faces(objects,c,width,height){const focal=Math.min(width,height)*1.1;return objects.flatMap(cube).map(f=>{const points=clip(f.points.map(p=>cameraPoint(p,c)));if(points.length<3)return null;return {color:f.color,shade:f.shade,depth:points.reduce((s,p)=>s+p[2],0)/points.length,points:points.map(p=>project(p,width,height,focal))};}).filter(Boolean).sort((a,b)=>b.depth-a.depth);}
 function tick3D(d,state,keys,dt){
  dt=Math.max(0,Math.min(.05,dt));const p={...state.player};let vx=Number(!!keys.right)-Number(!!keys.left),vy=Number(!!keys.down)-Number(!!keys.up),norm=Math.hypot(vx,vy)||1;const solids=state.objects.filter(o=>o.kind==='wall'||o.kind==='box');
  const h=o=>o.kind==='coin'?Math.max(4,o.size/4):o.size;
  const xy=(a,b)=>a.x<b.x+b.size&&a.x+a.size>b.x&&a.y<b.y+b.size&&a.y+a.size>b.y;
  const collides=(a,b)=>xy(a,b)&&a.z<b.z+h(b)&&a.z+h(a)>b.z;
  const clamp=(n,max)=>Math.max(0,Math.min(max-p.size,n));
  for(const [axis,velocity,max] of [['x',vx,d.width],['y',vy,d.height]]){const next={...p,[axis]:clamp(p[axis]+velocity/norm*d.speed*dt,max)};if(!solids.some(o=>collides(next,o)))p[axis]=next[axis];}
  let vz=state.vz??0,ground=0;for(const o of solids)if(xy(p,o)&&o.z+h(o)<=p.z+.001)ground=Math.max(ground,o.z+h(o));
  if(keys.jump&&!state.jumpHeld&&p.z<=ground+.001)vz=240;
  vz-=550*dt;let z=p.z+vz*dt;
  if(vz<=0&&z<=ground){z=ground;vz=0;}
  if(vz>0)for(const o of solids)if(xy(p,o)&&p.z+h(p)<=o.z&&z+h(p)>o.z){z=o.z-h(p);vz=0;}
  p.z=Math.max(0,z);
  let score=state.score;const objects=state.objects.filter(o=>{if(o.kind==='coin'&&collides(p,o)){score++;return false;}return true;});
  return {player:p,objects,score,vz,jumpHeld:!!keys.jump};
 }
 return {camera,cameraPoint,clip,project,cube,faces,tick3D};
}
const infinityGeometry=geometry();
if(typeof module!=='undefined')module.exports=infinityGeometry;
