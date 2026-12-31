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
    if(i%3===0||z>1.2&&x<1){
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
  function hiker(coat,trim){
    const base=group(scene),body=group(base);
    shape(base,shadow,0,0,0,.39,.033,.3);
    shape(body,coat,0,.49,0,.295,.34,.25);
    shape(body,0x754036,0,.52,-.24,.265,.28,.14);
    shape(body,0xbf7041,0,.64,-.29,.26,.13,.12);
    const boots=[],arms=[];
    for(const s of [-1,1]){
      const leg=group(body,s*.135,.32,0);
      boots.push(leg);
      shape(leg,0x323352,0,-.11,0,.099,.17,.1);
      shape(leg,0x522e3c,0,-.22,.04,.116,.105,.157);
      const arm=group(body,s*.25,.65);
      arms.push(arm);
      shape(arm,coat,0,-.14,0,.105,.21,.11);
      shape(arm,trim,0,-.3,0,.097);
    }
    shape(body,trim,0,.735,0,.337,.105,.313);
    shape(body,trim,-.175,.6,.221,.076,.19,.06).rotation.z=-.26;
    shape(body,0x492434,0,1,-.035,.399,.375,.368);
    shape(body,0xffbd89,0,.988,.065,.37,.327,.335);
    for(const s of [-1,1]){
      shape(body,0x26182b,s*.128,.987,.381,.028,.046,.024);
      shape(body,0xff7869,s*.217,.928,.327,.056,.03,.023);
    }
    shape(body,coat,0,1.26,-.009,.421,.316,.41);
    shape(body,coat,0,1.17,0,.454,.107,.437);
    shape(body,0xffefdb,0,1.585,0,.119);
    return (x,step,k,s)=>{
      const z=trail(x)*k+s*.08;
      base.position.set(x,height(x,z)+.018,z);
      base.rotation.y=k*(PI/2-Math.atan(1.06*cos(x*1.25)))-s*.23;
      body.position.y=.012*Math.cos(2*step)*k;
      body.rotation.z=.045*sin(step)*k;
      boots.forEach((b,i)=>{
        const angle=step+i*PI;
        b.rotation.x=sin(angle)*.55*k;
        const stride=-.22*sin(b.rotation.x);
        const dx=stride*sin(base.rotation.y),dz=stride*cos(base.rotation.y);
        b.position.y=.30+height(x+dx,z+dz)-height(x,z)+.11*Math.max(0,cos(angle))*k;
        arms[i].rotation.x=-b.rotation.x;
        arms[i].rotation.z=(i?1:-1)*(.16+(1-k)*(1.88+.29*sin(step*2)));
      });
    };
  }
  const hikers=[hiker(0xe84249,0xffba37),hiker(0x12a7ad,0xffde86)];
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
    hikers.forEach((move,i)=>move(x+(i-.5)*1.04,x*10+i*2+Math.max(0,t-10)*1.8,k,i*2-1));
    const y=height(x,z)+1.6;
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
