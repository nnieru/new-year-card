import {makeNiell} from './niell';
import * as T from 'three';

export function start(root, phase, fail) {
  const renderer=new T.WebGLRenderer({alpha:true, antialias:true});
  const canvas=renderer.domElement;
  root.append(canvas);
  canvas.addEventListener('webglcontextlost',fail);
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-5,5,5,-5,.1,100);
  const {sin,cos,exp,PI}=Math;
  let seed=27;
  const rand=()=> (seed=seed*16807%2147483647)/2147483647;
  function group(parent,x=0,y=0,z=0){
    const g=new T.Group();
    parent.add(g);g.position.set(x,y,z);return g;
  }
  const ball=new T.SphereGeometry(1,24,16), cone=new T.ConeGeometry(1,1,12);
  const mats=new Map();
  function shape(parent,color,x,y,z,w,h=w,d=w,geo=ball){
    if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color}));
    const m=new T.Mesh(geo,mats.get(color));
    m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m;
  }
  scene.add(new T.HemisphereLight(0xfff4ff,0xc4bafe,1.65));
  function sun(color,power,x,y,z){
    const light=new T.DirectionalLight(color,power);
    light.position.set(x,y,z);scene.add(light);
  }
  sun(0xffd6a7,2.2,5,6,4);
  sun(0xffa0d0,3,-3,3,-5);
  const snow=0xc7d7ff, shadow=0x8999d1;
  function height(x,z){
    return -.048*x*x-.09*z*z-.12*z+.08*sin(x*2)*sin(z);
  }
  const trail=x=>.85*sin(x*1.25);
  const hill=new T.PlaneGeometry(34,20,200,110);
  hill.rotateX(-PI/2);
  const pos=hill.attributes.position;
  for(let i=0;i<pos.count;i++)pos.setY(i,height(pos.getX(i),pos.getZ(i)));
  shape(scene,snow,0,0,0,1,1,1,hill);
  hill.computeVertexNormals();
  for(let i=0;i<64;i++){
    const x=-11+i*.18,z=trail(x)+(i%2?.13:-.13);
    const print=shape(scene,0xa3b5e3,x,height(x,z),z,.098,.016,.061);
    print.rotation.z=-.096*x;
  }
  for(let i=0;i<104;i++){
    const x=rand()*21-13,z=rand()*10-5;
    if(Math.abs(z-trail(x))<1.1||Math.hypot(x,z)<2)continue;
    const g=group(scene,x,height(x,z),z);
    const size=(.5+rand()*.8)*(z < -2 && Math.abs(x)<1.4?.78:1);
    g.scale.setScalar(size);
    shape(g,shadow,0,-.05,0,.53,.11,.46);
    if(i%3===0||z>trail(x)&&x<1){
      shape(g,0x7179a4,0,0,0,.34,.28,.3);
      shape(g,snow,0,.14,0,.32,.18,.3);
    }else{
      shape(g,0x754555,0,.15,0,.1,.42,.1);
      for(let j=0;j<3;j++){
        const r=.55-j*.095;
        shape(g,0x205469,0,.62+j*.4,0,r,1,r,cone);
        shape(g,snow,0,.76+j*.4,0,r*.96,.94,r*.96,cone);
      }
    }
  }
  const {body,head,legs,arms,smile,grin,tongue}=makeNiell(scene,group,shape);
  const contact=shape(scene,shadow,0,0,0,.35,.03,.24);
  function walk(x,z,k,t){
    const step=x*8.8;
    const facing=k*(1.35-Math.atan(.82*cos(x*1.25)));
    contact.position.set(x,height(x,z),z);
    contact.rotation.z=-.096*x;
    body.position.copy(contact.position);
    body.position.y+=.018+.018*Math.cos(step*2)*k;
    body.rotation.y=facing;
    head.rotation.x=-.2+.046*cos(step)*k;
    head.rotation.y=-.36*k;
    grin.visible=t>=10;
    tongue.visible=grin.visible;
    smile.visible=!grin.visible;
    legs.forEach((leg,i)=>{
      const a=step+i*PI;
      leg.rotation.x=sin(a)*.55*k;
      const stride=-.4*sin(leg.rotation.x);
      const dx=stride*sin(facing)+leg.position.x*cos(facing);
      const dz=stride*cos(facing)-leg.position.x*sin(facing);
      leg.position.y=.48+height(x+dx,z+dz)-height(x,z)+.095*Math.max(0,cos(a))*k;
      const {shoulder,elbow,s}=arms[i];
      shoulder.rotation.x=-leg.rotation.x*.85;
      shoulder.rotation.z=s*(.12+(1-k)*1.65);
      elbow.rotation.z=s*(1-k)*(.59+.31*sin(5*t));
      elbow.rotation.x=-.25;
    });
  }
  const bursts=Array.from({length:5},(_,j)=>{
    const geometry=new T.BufferGeometry();
    const coords=new T.BufferAttribute(new Float32Array(96*6*3),3);
    geometry.setAttribute("position",coords);
    const material=new T.PointsMaterial({color:[0xffcf62,0xff85be,0x73faff,0xfff5ba,0xfcb3ff][j],size:3,transparent:true,depthWrite:false});
    const points=new T.Points(geometry,material);
    points.frustumCulled=false;
    scene.add(points);
    const speeds=Array.from({length:96},()=>.55+.55*rand());
    return t=>{
      const age=(t-10-j*.68)%3.4;
      points.visible=age>=0&&age<2;
      if(!points.visible)return;
      points.position.set([-.29,.29,-.36,.36,0][j]*Math.min(camera.right*2,19),[4.4,5.1,2.75,3,5.3][j],-2);
      material.opacity=Math.min(1,2-age)*(t<13?1:Math.max(.36,1-(t-13)*.6));
      for(let i=0;i<96;i++)for(let l=0;l<6;l++){
        const a=Math.max(0,age-l*.028),r=(1-exp(-2*a))*speeds[i]*Math.min(1.9,camera.right*.45);
        coords.setXYZ(i*6+l,r*cos(i*2.4),r*sin(i*2.4)-.47*a*a,0);
      }
      coords.needsUpdate=true;
    };
  });
  let frame,begin,stage;
  const resize=()=>{
    const w=root.clientWidth,h=root.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio,2));
    renderer.setSize(w,h);
    camera.right=5*w/h;camera.left=-camera.right;camera.updateProjectionMatrix();
  };
  resize();window.addEventListener('resize',resize);
  function draw(now){
    begin??=now;
    const t=(now-begin)/1000;
    const u=Math.min(1,t/10),k=Math.min(1,(1-u)*6);
    const x=-8*(1-u)*(1-u*u),z=trail(x)*k;
    walk(x,z,k,t);
    const y=height(x,z)+1.92;
    camera.position.set(x+2*k,y+5,z+12);
    camera.lookAt(x,y,z);
    const next=t<6?'climb':t<13?'summit':'end';
    if(next!==stage){phase(next);stage=next}
    bursts.forEach(update=>update(t));
    renderer.render(scene,camera);
    frame=requestAnimationFrame(draw);
  }
  frame=requestAnimationFrame(draw);
  return ()=>{
    cancelAnimationFrame(frame);
    window.removeEventListener('resize',resize);
    canvas.removeEventListener('webglcontextlost',fail);
    const resources=new Set();
    scene.traverse(o=>{if(o.geometry){resources.add(o.geometry);resources.add(o.material)}});
    resources.forEach(r=>r.dispose());
    renderer.dispose();canvas.remove();
  };
}
