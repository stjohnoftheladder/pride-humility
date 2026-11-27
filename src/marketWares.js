import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const COLORS={wood:0x775339,crust:0xb87835,score:0xe2bf77,clay:0xb36e4c,dark:0x403226,olive:0x53663a,leaf:0x658049,straw:0xb39158,linen:0xcdbf9d,red:0x9b4941,blue:0x4f6e8b,purple:0x735172,iron:0x454d50,brass:0xb19755,water:0x5c91a3,fish:0x8aaba9,fig:0x79607d,fruit:0xc29248,ink:0x25201a,parchment:0xd9cba7,glass:0x8bb6b3};

/** Static wares share a material batch across the whole market. Local +Z faces
 * the road; the same model reads correctly on either side of the street. */
export function buildMarketWares(parent,stalls){
  const root=new THREE.Group();root.name='trade-specific-market-wares';parent.add(root);
  const batches=new Map(),displays=new Map(),dummy=new THREE.Object3D();let frame,display;
  const add=(geo,color,x,y,z,sx=1,sy=1,sz=1,rx=0,ry=0,rz=0)=>{
    dummy.position.set(x,y,z);dummy.scale.set(sx,sy,sz);dummy.rotation.set(rx,ry,rz);dummy.updateMatrix();
    geo.applyMatrix4(dummy.matrix).applyMatrix4(frame);geo.computeBoundingBox();display.bounds.union(geo.boundingBox);
    if(!batches.has(color))batches.set(color,[]);batches.get(color).push(geo);
  };
  const box=(x,y,z,w,h,d,c=COLORS.wood,ry=0,rz=0)=>add(new THREE.BoxGeometry(w,h,d),c,x,y,z,1,1,1,0,ry,rz);
  const ball=(x,y,z,rx,ry,rz,c)=>add(new THREE.SphereGeometry(1,8,5),c,x,y,z,rx,ry,rz);
  const tube=(x,y,z,r,h,c,rx=0,rz=0)=>add(new THREE.CylinderGeometry(r,r,h,10),c,x,y,z,1,1,1,rx,0,rz);
  const ring=(x,y,z,r,t,c,rx=0,ry=0)=>add(new THREE.TorusGeometry(r,t,5,14),c,x,y,z,1,1,1,rx,ry,0);
  const tray=(x=0,z=0,w=1.55,d=1.35)=>{
    box(x,0.935,z,w,0.06,d);for(const s of [-1,1]){box(x+s*w/2,1,z,0.04,0.12,d);box(x,1,z+s*d/2,w,0.12,0.04);}
  };
  const cup=(x,z,c=COLORS.clay,scale=1,y=0.94)=>{
    const points=[[0,0],[0.1,0],[0.15,0.06],[0.17,0.25],[0.18,0.28]].map(([a,b])=>new THREE.Vector2(a,b));
    add(new THREE.LatheGeometry(points,10),c,x,y,z,scale,scale,scale);
    ring(x,y+0.28*scale,z,0.18*scale,0.018*scale,c,Math.PI/2);
    add(new THREE.CircleGeometry(0.145*scale,12),COLORS.dark,x,y+0.23*scale,z,1,1,1,-Math.PI/2);
  };
  const jug=(x,z,c=COLORS.clay,scale=1)=>{
    const profile=[[0,0],[0.12,0],[0.22,0.12],[0.23,0.32],[0.12,0.48],[0.09,0.55],[0.11,0.58]].map(([a,b])=>new THREE.Vector2(a,b));
    add(new THREE.LatheGeometry(profile,10),c,x,0.94,z,scale,scale,scale);
    ring(x,0.94+0.58*scale,z,0.11*scale,0.02*scale,c,Math.PI/2);
    ring(x+0.18*scale,0.94+0.39*scale,z,0.13*scale,0.025*scale,c);
  };
  const bowl=(x,z,c=COLORS.clay,scale=1,contents=null,y=0.94)=>{
    const profile=[[0,0],[0.1,0],[0.23,0.07],[0.31,0.17],[0.32,0.2]].map(([a,b])=>new THREE.Vector2(a,b));
    add(new THREE.LatheGeometry(profile,12),c,x,y,z,scale,scale,scale);ring(x,y+0.2*scale,z,0.32*scale,0.02*scale,c,Math.PI/2);
    if(contents)add(new THREE.CircleGeometry(0.29*scale,14),contents,x,y+0.15*scale,z,1,1,1,-Math.PI/2);
  };
  const leaf=(x,y,z,c=COLORS.leaf,angle=0)=>{
    const shape=new THREE.Shape();shape.moveTo(0,-0.1);shape.quadraticCurveTo(0.11,0,0,0.17);shape.quadraticCurveTo(-0.11,0,0,-0.1);
    add(new THREE.ShapeGeometry(shape),c,x,y,z,1,1,1,-Math.PI/2,angle);
  };
  const sprig=(x,z,angle=0)=>{
    box(x,0.99,z,0.018,0.025,0.55,COLORS.straw,angle);
    for(let i=0;i<4;i++)for(const side of [-1,1])leaf(x+side*0.09,1+i*0.003,z-0.2+i*0.12,COLORS.leaf,side*0.7+angle);
  };
  const makers={
    bread(){
      tray();for(let i=0;i<5;i++){const x=(i%3-1)*0.46,z=i<3?-0.3:0.3;ball(x,1.08,z,0.21,0.12,0.29,COLORS.crust);for(let k=0;k<3;k++)box(x,1.194,z+(k-1)*0.12,0.2,0.008,0.022,COLORS.score,0.4);}
    },
    silk(){
      for(const [i,c]of [COLORS.red,COLORS.blue,COLORS.purple].entries()){
        box(-0.3+i*0.33,0.98+i*0.04,-0.35,0.65,0.055,0.6,c);
        tube(-0.48+i*0.46,1.08,0.25,0.11,0.65,c,0,Math.PI/2);tube(-0.48+i*0.46+0.33,1.08,0.25,0.085,0.015,COLORS.linen,0,Math.PI/2);
      }
      box(0.15,0.7,0.94,0.48,0.5,0.025,COLORS.purple);for(const x of [-0.05,0.35])box(x,0.7,0.956,0.025,0.5,0.01,COLORS.brass);
    },
    pots(){jug(-0.45,-0.25);jug(0.35,-0.3,COLORS.clay,1.2);cup(-0.3,0.4);bowl(0.4,0.4,COLORS.clay,0.8);},
    olives(){
      for(const x of [-0.42,0.42]){bowl(x,0,COLORS.clay,1.05);for(let i=0;i<16;i++){const a=i*2.4,r=0.04+(i%4)*0.055;ball(x+Math.cos(a)*r,1.12+(i>11?0.025:0),Math.sin(a)*r,0.045,0.035,0.06,i%3?COLORS.olive:COLORS.dark);}}
      sprig(0,-0.48);
    },
    wreaths(){
      for(const x of [-0.43,0.43]){ring(x,0.98,0,0.28,0.025,COLORS.straw,Math.PI/2);for(let i=0;i<12;i++){const a=i*Math.PI/6;leaf(x+Math.cos(a)*0.28,1.01,Math.sin(a)*0.28,COLORS.olive,-a);}}
      box(0.4,0.99,0.42,0.05,0.02,0.35,COLORS.red);
    },
    perfume(){
      for(let i=0;i<6;i++){const x=(i%3-1)*0.46,z=i<3?-0.3:0.32;ball(x,1.08,z,0.1,0.14,0.1,i%2?COLORS.glass:COLORS.clay);tube(x,1.26,z,0.045,0.14,COLORS.brass);tube(x,1.35,z,0.055,0.04,COLORS.wood);}
      sprig(-0.3,0.65);
    },
    shoes(){
      for(let row=0;row<2;row++)for(const side of [-1,1]){
        const x=side*0.22,z=row?0.4:-0.35;ball(x,0.99,z,0.15,0.045,0.3,COLORS.dark);ball(x,1.06,z-0.09,0.14,0.09,0.19,COLORS.wood);
        for(const d of [-0.03,0.12])box(x,1.055,z+d,0.27,0.045,0.055,COLORS.crust,0,-0.08);
      }
    },
    ink(){
      box(0.05,0.965,0,1.1,0.035,1.1,COLORS.parchment);
      for(let i=0;i<6;i++)box(-0.02+(i%2)*0.03,0.987,-0.4+i*0.14,0.75,0.006,0.012,COLORS.ink);
      for(const x of [-0.65,0.65]){tube(x,1.02,-0.45,0.1,0.15,COLORS.ink);ring(x,1.1,-0.45,0.075,0.018,COLORS.iron,Math.PI/2);}
      const feather=new THREE.Shape();feather.moveTo(0,0);feather.quadraticCurveTo(-0.18,0.3,0,0.65);feather.quadraticCurveTo(0.08,0.3,0,0);
      add(new THREE.ShapeGeometry(feather),COLORS.linen,0.6,1.05,-0.4,1,1,1,0.35,0,-0.35);
    },
    grain(){
      for(const x of [-0.45,0.4]){ball(x,1.12,-0.15,0.29,0.22,0.31,COLORS.linen);ring(x,1.27,-0.15,0.2,0.025,COLORS.straw,Math.PI/2);
        for(let i=0;i<22;i++){const a=i*2.4,r=(i%5)*0.035;ball(x+Math.cos(a)*r,1.27+(i%3)*0.008,-0.15+Math.sin(a)*r,0.022,0.013,0.035,COLORS.score);}}
      box(0,0.99,0.48,0.035,0.035,0.6,COLORS.straw);for(let i=0;i<7;i++)ball(-0.07+(i%2)*0.14,1.01,0.26+i*0.065,0.07,0.035,0.045,COLORS.score);
    },
    fruit(){
      tray();for(let i=0;i<13;i++){const x=(i%4-1.5)*0.32,z=-0.4+Math.floor(i/4)*0.3;ball(x,1.09,z,0.12,0.12,0.12,i%3?COLORS.fig:COLORS.fruit);box(x,1.22,z,0.015,0.055,0.015,COLORS.wood);}
    },
    iron(){
      box(0.15,1,-0.1,0.5,0.1,0.8,COLORS.iron);box(0.15,1.1,-0.25,0.6,0.1,0.35,COLORS.iron);add(new THREE.ConeGeometry(0.17,0.4,6),COLORS.iron,0.63,1.1,-0.25,1,1,1,0,0,-Math.PI/2);
      box(-0.48,1.02,0.25,0.06,0.06,0.65,COLORS.wood,0.4);box(-0.6,1.07,0.02,0.32,0.12,0.13,COLORS.iron,0.4);
      for(const x of [-0.3,0.2,0.6]){box(x,0.98,0.55,0.18,0.04,0.25,COLORS.iron);tube(x,1,0.55,0.025,0.25,COLORS.dark,Math.PI/2);}
    },
    water(){jug(-0.45,-0.25,COLORS.clay,1.2);jug(0.35,-0.3,COLORS.clay,1.1);bowl(0.25,0.4,COLORS.clay,0.75,COLORS.water);cup(-0.45,0.5);},
    fish(){
      tray();for(let i=0;i<4;i++){
        const x=(i%2?0.4:-0.4),z=i<2?-0.3:0.35;ball(x,1.02,z,0.13,0.055,0.3,COLORS.fish);
        const tail=new THREE.Shape();tail.moveTo(-0.15,-0.09);tail.lineTo(0,0.06);tail.lineTo(0.15,-0.09);tail.closePath();add(new THREE.ShapeGeometry(tail),COLORS.iron,x,1.02,z-0.32,1,1,1,-Math.PI/2);
        ball(x+0.06,1.06,z+0.19,0.016,0.012,0.016,COLORS.ink);box(x,1.075,z-0.02,0.025,0.012,0.2,COLORS.iron);
      }
    },
    lanterns(){
      for(const x of [-0.48,0.4]){
        const c=x<0?COLORS.iron:COLORS.brass;box(x,0.98,0,0.36,0.07,0.36,c);box(x,1.28,0,0.26,0.48,0.26,COLORS.score);
        for(const dx of [-0.17,0.17])for(const dz of [-0.17,0.17])box(x+dx,1.28,dz,0.035,0.6,0.035,c);
        add(new THREE.ConeGeometry(0.3,0.19,4),c,x,1.62,0,1,1,1,0,Math.PI/4);ring(x,1.82,0,0.12,0.025,c);
      }
    },
    glass(){
      for(const x of [-0.5,0,0.5]){cup(x,-0.32,COLORS.glass,0.85);ball(x,1.03,0.35,0.16,0.07,0.16,COLORS.glass);tube(x,1.17,0.35,0.035,0.24,COLORS.glass);bowl(x,0.35,COLORS.glass,0.5,null,1.28);}
    },
    rope(){
      for(const [x,z]of [[-0.4,-0.25],[0.4,0.2]])for(let i=0;i<4;i++)ring(x,0.98+i*0.035,z,0.28-i*0.045,0.025,COLORS.straw,Math.PI/2);
      for(const x of [-0.12,0.12])tube(x,1.01,0.6,0.024,0.5,COLORS.straw,Math.PI/2);ring(0,1.02,0.4,0.14,0.025,COLORS.straw,Math.PI/2);
    },
    soup(){
      const potProfile=[[0,0],[0.24,0],[0.4,0.1],[0.41,0.36],[0.34,0.45]].map(([a,b])=>new THREE.Vector2(a,b));add(new THREE.LatheGeometry(potProfile,12),COLORS.iron,-0.3,0.94,-0.18);
      add(new THREE.CircleGeometry(0.33,16),COLORS.olive,-0.3,1.36,-0.18,1,1,1,-Math.PI/2);ring(-0.3,1.39,-0.18,0.34,0.025,COLORS.iron,Math.PI/2);
      for(const z of [-0.1,0.45])bowl(0.5,z,COLORS.clay,0.6,COLORS.olive);
      box(-0.5,1.39,0.45,0.035,0.03,0.65,COLORS.wood,-0.2);ball(-0.56,1.4,0.17,0.1,0.025,0.12,COLORS.wood);
    },
    herbs(){sprig(-0.45,-0.25,-0.2);sprig(0.1,-0.25,0.2);sprig(-0.35,0.45,0.3);bowl(0.5,0.35,COLORS.clay,0.7);tube(0.5,1.2,0.35,0.055,0.35,COLORS.straw,0.5);},
    pigments(){
      box(-0.22,1.05,-0.15,0.65,0.12,0.8,COLORS.wood);box(-0.22,1.12,-0.15,0.55,0.025,0.7,COLORS.brass);
      ball(-0.22,1.145,-0.3,0.11,0.01,0.11,COLORS.dark);box(-0.22,1.145,-0.05,0.22,0.012,0.28,COLORS.red);
      for(const [i,c]of [COLORS.red,COLORS.blue,COLORS.olive].entries())bowl(0.48,-0.4+i*0.4,COLORS.clay,0.35,c);
      for(let i=0;i<3;i++){box(-0.5+i*0.18,0.98,0.55,0.02,0.025,0.5,COLORS.straw,0.3);box(-0.57+i*0.18,0.98,0.31,0.035,0.025,0.12,COLORS.dark,0.3);}
    },
  };
  for(const stall of stalls){
    if(stall.trade.goods==='books')continue;
    const maker=makers[stall.trade.goods];if(!maker)throw new Error(`No wares for ${stall.trade.goods}`);
    frame=new THREE.Matrix4().makeRotationY(-stall.side*Math.PI/2);frame.setPosition(stall.x,0,stall.z);
    display={goods:stall.trade.goods,x:stall.x,z:stall.z,bounds:new THREE.Box3()};displays.set(stall.trade.goods,display);maker();
  }
  for(const [color,geometries]of batches){
    const mesh=new THREE.Mesh(mergeGeometries(geometries),new THREE.MeshLambertMaterial({color,side:THREE.DoubleSide}));mesh.name=`wares-material-${color.toString(16)}`;root.add(mesh);for(const geo of geometries)geo.dispose();
  }
  return {group:root,displays,batchCount:batches.size};
}
