import * as THREE from 'three';

export function createMatch(container, callbacks = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x08130f);
  scene.fog = new THREE.Fog(0x08130f, 42, 100);
  const camera = new THREE.PerspectiveCamera(43, 1, 0.1, 180);
  camera.position.set(0, 29, 34);
  camera.lookAt(0, 0, 0);

  const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.7));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  container.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xc8e5ff, 0x263c2b, 2.0));
  const sun = new THREE.DirectionalLight(0xfff2d6, 2.2);
  sun.position.set(-12, 30, 14); sun.castShadow = true; sun.shadow.mapSize.set(1024,1024); scene.add(sun);

  const pitch = new THREE.Mesh(new THREE.PlaneGeometry(68, 104), new THREE.MeshStandardMaterial({ color: 0x17653c, roughness: 0.94 }));
  pitch.rotation.x = -Math.PI/2; pitch.receiveShadow = true; scene.add(pitch);
  for (let i=0;i<13;i++) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(68, 8), new THREE.MeshBasicMaterial({ color: i%2 ? 0x1a7042 : 0x17653c }));
    stripe.rotation.x=-Math.PI/2; stripe.position.set(0,0.012,-48+i*8); scene.add(stripe);
  }

  const lineMat = new THREE.MeshBasicMaterial({color:0xe7f1e8});
  function line(x1,z1,x2,z2,width=0.13) {
    const len=Math.hypot(x2-x1,z2-z1);
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(width,0.035,len),lineMat);
    mesh.position.set((x1+x2)/2,0.035,(z1+z2)/2); mesh.rotation.y=Math.atan2(x2-x1,z2-z1); scene.add(mesh);
  }
  line(-34,-52,34,-52); line(-34,52,34,52); line(-34,-52,-34,52); line(34,-52,34,52);
  line(-34,0,34,0);
  const circle = new THREE.Mesh(new THREE.RingGeometry(9.05,9.18,64),lineMat); circle.rotation.x=-Math.PI/2; circle.position.y=0.045; scene.add(circle);
  const centerSpot = new THREE.Mesh(new THREE.CircleGeometry(.23,20),lineMat); centerSpot.rotation.x=-Math.PI/2; centerSpot.position.y=.05; scene.add(centerSpot);
  for (const z of [-52,52]) {
    const box = new THREE.Mesh(new THREE.BoxGeometry(22,0.04,16),new THREE.MeshBasicMaterial({color:0xe7f1e8,wireframe:true}));
    box.position.set(0,.04,z+(z<0?8:-8)); scene.add(box);
    const goal = new THREE.Group();
    const goalMat = new THREE.MeshStandardMaterial({color:0xf4f4ed,metalness:.35,roughness:.4});
    for (const x of [-5.5,5.5]) { const post=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,3.1,8),goalMat); post.position.set(x,1.55, z); goal.add(post); }
    const bar=new THREE.Mesh(new THREE.CylinderGeometry(.13,.13,11,8),goalMat); bar.rotation.z=Math.PI/2; bar.position.set(0,3.1,z); goal.add(bar);
    const net=new THREE.Mesh(new THREE.BoxGeometry(11,3,2.5),new THREE.MeshBasicMaterial({color:0xdce9e3,wireframe:true,transparent:true,opacity:.3})); net.position.set(0,1.5,z+(z<0?-1.2:1.2)); goal.add(net); scene.add(goal);
  }

  // Stadium tiers and floodlight towers.
  for (const side of [-1,1]) {
    const stand = new THREE.Mesh(new THREE.BoxGeometry(76,12,12),new THREE.MeshStandardMaterial({color:0x172b28,roughness:.85}));
    stand.position.set(0,4,side*60); scene.add(stand);
    for (let row=0;row<5;row++) {
      const band=new THREE.Mesh(new THREE.BoxGeometry(77,.22,1.2),new THREE.MeshStandardMaterial({color:row%2?0x53645b:0x283d35}));
      band.position.set(0,2+row*1.65,side*(55+row*.9)); scene.add(band);
    }
  }
  for (const x of [-37,37]) for (const z of [-48,48]) {
    const pole=new THREE.Mesh(new THREE.CylinderGeometry(.18,.3,19,8),new THREE.MeshStandardMaterial({color:0x9caea4})); pole.position.set(x,9.5,z); scene.add(pole);
    const lamp=new THREE.PointLight(0xe8f5ff,32,45); lamp.position.set(x,19,z); scene.add(lamp);
  }

  const players=[];
  const homeMat=new THREE.MeshStandardMaterial({color:0xf1f0e8,roughness:.7});
  const awayMat=new THREE.MeshStandardMaterial({color:0x263bba,roughness:.7});
  const homeShorts=new THREE.MeshStandardMaterial({color:0xe7e9e5});
  const awayShorts=new THREE.MeshStandardMaterial({color:0x8c2438});
  const skin=new THREE.MeshStandardMaterial({color:0x986746});
  function makePlayer(team,x,z,index) {
    const group=new THREE.Group();
    const shirt=new THREE.Mesh(new THREE.CapsuleGeometry(.48,.72,4,8),team==='home'?homeMat:awayMat); shirt.position.y=1.2; shirt.castShadow=true; group.add(shirt);
    const shorts=new THREE.Mesh(new THREE.BoxGeometry(.82,.35,.58),team==='home'?homeShorts:awayShorts); shorts.position.y=.66; group.add(shorts);
    const head=new THREE.Mesh(new THREE.SphereGeometry(.28,12,10),skin); head.position.y=2.05; head.castShadow=true; group.add(head);
    const legMat=new THREE.MeshStandardMaterial({color:0x202329});
    for (const dx of [-.23,.23]) { const leg=new THREE.Mesh(new THREE.CylinderGeometry(.105,.13,.58,8),legMat); leg.position.set(dx,.3,0); group.add(leg); }
    group.position.set(x,0,z); scene.add(group);
    const p={group,team,index,vx:0,vz:0,homeX:x,homeZ:z}; players.push(p); return p;
  }
  // Eleven per side, in recognisable tactical formations.
  const homeSpots=[[-27,0],[-10, -36],[10,-36],[-23,-19],[-8,-19],[8,-19],[23,-19],[-18,2],[0,-4],[18,2],[0,-45]];
  const awaySpots=[[-27,0],[-10,36],[10,36],[-23,19],[-8,19],[8,19],[23,19],[-18,-2],[0,4],[18,-2],[0,45]];
  homeSpots.forEach((p,i)=>makePlayer('home',p[0],p[1],i));
  awaySpots.forEach((p,i)=>makePlayer('away',p[0],p[1],i));
  const controlled=players[8];
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.48,20,16),new THREE.MeshStandardMaterial({color:0xf8f8f3,roughness:.55}));
  ball.position.set(0,.5,-3); ball.castShadow=true; scene.add(ball);
  const ballLines=new THREE.Group(); ball.add(ballLines);
  const ballVelocity=new THREE.Vector3();
  const keys={}; const touch={}; let running=false,elapsed=0,last=performance.now(),raf=0;
  const clockTimer=setInterval(()=>{ if(running){elapsed+=1; callbacks.onClock?.(elapsed);}},1000);
  const onKeyDown=e=>{keys[e.key.toLowerCase()]=true;if([' ','arrowup','arrowdown','arrowleft','arrowright'].includes(e.key.toLowerCase()))e.preventDefault();};
  const onKeyUp=e=>{keys[e.key.toLowerCase()]=false;};
  window.addEventListener('keydown',onKeyDown); window.addEventListener('keyup',onKeyUp);

  function reset() {
    players.forEach(p=>{p.group.position.set(p.homeX,0,p.homeZ);p.vx=0;p.vz=0;});
    ball.position.set(0,.5,-3);ballVelocity.set(0,0,0);elapsed=0;callbacks.onClock?.(0);
  }
  function kick(power,forward=true) {
    const dx=ball.position.x-controlled.group.position.x, dz=ball.position.z-controlled.group.position.z;
    const d=Math.hypot(dx,dz);
    if(d<3.2){const dir=new THREE.Vector3(forward?dx*.25:0,0,forward? -1:1); if(Math.abs(dx)>Math.abs(dz))dir.set(Math.sign(dx),0,0);dir.normalize();ballVelocity.set(dir.x*power,0,dir.z*power);callbacks.onNotice?.(forward?'SHOT TAKEN':'PASS PLAYED');}
  }
  function update(dt) {
    if(!running)return;
    const sprint=keys.shift||touch.sprint;
    let mx=(keys.d||keys.arrowright||touch.right?1:0)-(keys.a||keys.arrowleft||touch.left?1:0);
    let mz=(keys.s||keys.arrowdown||touch.down?1:0)-(keys.w||keys.arrowup||touch.up?1:0);
    const mag=Math.hypot(mx,mz)||1;mx/=mag;mz/=mag;
    const speed=sprint?13:8.5;
    controlled.group.position.x=THREE.MathUtils.clamp(controlled.group.position.x+mx*speed*dt,-31,31);
    controlled.group.position.z=THREE.MathUtils.clamp(controlled.group.position.z+mz*speed*dt,-49,49);
    if(mx||mz)controlled.group.rotation.y=Math.atan2(mx,mz);
    if(keys[' ']||touch.shoot){kick(24,true);keys[' ']=false;touch.shoot=false;}
    if(keys.e||touch.pass){kick(13,false);keys.e=false;touch.pass=false;}

    // Simple opposition pressure and teammate support.
    players.filter(p=>p.team==='away').forEach((p,i)=>{
      const target=i===8?controlled.group.position:ball.position;
      const dx=target.x-p.group.position.x,dz=target.z-p.group.position.z,d=Math.hypot(dx,dz);
      if(d>1.8){p.group.position.x+=dx/d*3.1*dt;p.group.position.z+=dz/d*3.1*dt;}
    });
    players.filter(p=>p.team==='home'&&p!==controlled).forEach((p,i)=>{
      const offset=(i%2?1:-1)*5;
      p.group.position.x+=(THREE.MathUtils.clamp(ball.position.x+offset,-29,29)-p.group.position.x)*dt*.18;
      p.group.position.z+=(THREE.MathUtils.clamp(ball.position.z+(i%3-1)*5,-47,47)-p.group.position.z)*dt*.18;
    });
    ballVelocity.multiplyScalar(Math.pow(.985,dt*60));
    ball.position.x+=ballVelocity.x*dt;ball.position.z+=ballVelocity.z*dt;
    ball.position.y=.48+Math.abs(Math.sin(elapsed*8))*Math.min(.35,ballVelocity.length()*.012);
    if(Math.abs(ball.position.x)>33){ball.position.x=Math.sign(ball.position.x)*33;ballVelocity.x*=-.55;}
    if(Math.abs(ball.position.z)>51){
      const scored=Math.abs(ball.position.x)<5.5;
      if(scored){callbacks.onScore?.(ball.position.z<0?'home':'away');callbacks.onNotice?.('GOAL!');reset();}
      else{ball.position.z=Math.sign(ball.position.z)*51;ballVelocity.z*=-.55;}
    }
    // Ball control: keep it close when the user approaches.
    const dist=ball.position.distanceTo(new THREE.Vector3(controlled.group.position.x,.5,controlled.group.position.z));
    if(dist<1.35&&ballVelocity.length()<3){ball.position.x+=(controlled.group.position.x-ball.position.x)*dt*3;ball.position.z+=(controlled.group.position.z+1-ball.position.z)*dt*3;}
    camera.position.x+=(controlled.group.position.x*.22-camera.position.x)*dt*1.4;
    camera.position.z+=(controlled.group.position.z*.25+34-camera.position.z)*dt*1.4;
    camera.lookAt(controlled.group.position.x*.12,0,0);
  }
  function resize(){const w=container.clientWidth||800,h=container.clientHeight||500;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
  const observer=new ResizeObserver(resize);observer.observe(container);resize();
  function loop(now){raf=requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.04);last=now;update(dt);renderer.render(scene,camera);}
  raf=requestAnimationFrame(loop);
  return {
    start(){running=true;callbacks.onNotice?.('PLAYING · BUILD YOUR ATTACK');},
    reset(){reset();running=true;},
    setTouch(action,active){touch[action]=active;},
    destroy(){cancelAnimationFrame(raf);clearInterval(clockTimer);observer.disconnect();window.removeEventListener('keydown',onKeyDown);window.removeEventListener('keyup',onKeyUp);renderer.dispose();container.innerHTML='';}
  };
}