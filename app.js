(function(){
const Q_N=[0.8164965809,0.4082482905,0.4082482905];            // axis of the 180° rotation in the polar decomposition M = Q·P
const P=[[1.666666666667, 0.333333333333, 0.333333333333], [0.333333333333, 1.666666666667, -0.333333333333], [0.333333333333, -0.333333333333, 1.666666666667]];                                           // symmetric stretch part
const M=[[1,1,1],[1,-1,1],[1,1,-1]];                     // u=x+y+z, v=x-y+z, w=x+y-z
const I3=[[1,0,0],[0,1,0],[0,0,1]];
function mul(A,B){const R=[[0,0,0],[0,0,0],[0,0,0]];for(let i=0;i<3;i++)for(let j=0;j<3;j++)for(let k=0;k<3;k++)R[i][j]+=A[i][k]*B[k][j];return R}
function det(A){return A[0][0]*(A[1][1]*A[2][2]-A[1][2]*A[2][1])-A[0][1]*(A[1][0]*A[2][2]-A[1][2]*A[2][0])+A[0][2]*(A[1][0]*A[2][1]-A[1][1]*A[2][0])}
function rot(t){const a=Math.PI*t,[x,y,z]=Q_N,c=Math.cos(a),s=Math.sin(a),C=1-c;
 return [[c+x*x*C,x*y*C-z*s,x*z*C+y*s],[y*x*C+z*s,c+y*y*C,y*z*C-x*s],[z*x*C-y*s,z*y*C+x*s,c+z*z*C]]}
function A(t){const S=I3.map((r,i)=>r.map((v,j)=>v+t*(P[i][j]-v)));return mul(rot(t),S)}
// sanity check: A(1) must equal M and det A(1) must equal 4
const A1=A(1);for(let i=0;i<3;i++)for(let j=0;j<3;j++)if(Math.abs(A1[i][j]-M[i][j])>1e-6)console.warn('A(1) != M');
// ---- three.js scene (z is up)
const cv=document.getElementById('c');const R=new THREE.WebGLRenderer({canvas:cv,antialias:true});R.setPixelRatio(Math.min(2,devicePixelRatio));
const scene=new THREE.Scene();scene.background=new THREE.Color(0x0b1a3a);
const cam=new THREE.PerspectiveCamera(45,1,0.1,100);cam.up.set(0,0,1);cam.position.set(7.5,-7.5,5);
const ctl=new THREE.OrbitControls(cam,cv);ctl.target.set(1.3,0.4,0.45);ctl.enableDamping=true;ctl.autoRotate=true;ctl.autoRotateSpeed=1.6;
scene.add(new THREE.AmbientLight(0xffffff,0.65));const dl=new THREE.DirectionalLight(0xffffff,0.9);dl.position.set(4,-3,8);scene.add(dl);
const grid=new THREE.GridHelper(10,10,0x4b6bb0,0x2a3f70);grid.rotation.x=Math.PI/2;grid.position.set(1.3,0.4,-1.3);scene.add(grid);
function arrow(dir,len,col){scene.add(new THREE.ArrowHelper(new THREE.Vector3(...dir),new THREE.Vector3(0,0,0),len,col,0.25,0.14))}
arrow([1,0,0],3.7,0xff6e6e);arrow([0,1,0],2.9,0x6ee68c);arrow([0,0,1],2.4,0x82b4ff);
function label(txt,pos,col){const c=document.createElement('canvas');c.width=256;c.height=96;const g=c.getContext('2d');g.font='bold 52px Calibri,Arial';g.fillStyle=col;g.textAlign='center';g.fillText(txt,128,64);
 const s=new THREE.Sprite(new THREE.SpriteMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthTest:false}));s.position.set(...pos);s.scale.set(1.3,0.5,1);scene.add(s)}
label('x , u',[4.1,0,0.1],'#ff8c8c');label('y , v',[0,3.3,0.1],'#8cf0a8');label('z , w',[0,0,2.8],'#9cc4ff');
// original unit cube (wireframe, blue)
const cg=new THREE.BoxGeometry(1,1,1);cg.translate(.5,.5,.5);
const ghost=new THREE.LineSegments(new THREE.EdgesGeometry(cg),new THREE.LineBasicMaterial({color:0x78beff}));scene.add(ghost);
const ghostFill=new THREE.Mesh(cg,new THREE.MeshPhongMaterial({color:0x4696ff,transparent:true,opacity:0.30,depthWrite:false}));scene.add(ghostFill);
// transformed solid (orange) – same box, driven by matrix A(t)
const mat=new THREE.MeshPhongMaterial({color:0xf28e01,transparent:true,opacity:0.62,side:THREE.DoubleSide,depthWrite:false,shininess:60});
const solid=new THREE.Mesh(cg,mat);solid.matrixAutoUpdate=false;scene.add(solid);
const wire=new THREE.LineSegments(new THREE.EdgesGeometry(cg),new THREE.LineBasicMaterial({color:0xffd27a}));wire.matrixAutoUpdate=false;scene.add(wire);
const tS=document.getElementById('t'),vol=document.getElementById('vol'),mtx=document.getElementById('mtx');
function apply(t){const a=A(t);const m=new THREE.Matrix4().set(a[0][0],a[0][1],a[0][2],0,a[1][0],a[1][1],a[1][2],0,a[2][0],a[2][1],a[2][2],0,0,0,0,1);
 solid.matrix.copy(m);wire.matrix.copy(m);solid.matrixWorldNeedsUpdate=true;wire.matrixWorldNeedsUpdate=true;
 const kk=Math.min(1,t/0.1);mat.color.setRGB(0.27*(1-kk)+0.95*kk,0.59*(1-kk)+0.56*kk,1.0*(1-kk)+0.0*kk);
 vol.textContent=det(a).toFixed(2);
 mtx.textContent=a.map(r=>r.map(v=>(v>=0?' ':'')+v.toFixed(2)).join('  ')).join('\n');
 tS.value=t;}
let playing=false,dir=1,tt=0,last=performance.now();
const playBtn=document.getElementById('play');
function setPlay(p){playing=p;playBtn.textContent=p?'❚❚ Pause':'▶ Play'}
playBtn.onclick=()=>{if(!playing&&tt>=1&&!document.getElementById('loop').checked)tt=0;setPlay(!playing)};
document.getElementById('reset').onclick=()=>{setPlay(false);tt=0;dir=1;apply(0)};
tS.oninput=()=>{setPlay(false);tt=parseFloat(tS.value);apply(tt)};
document.getElementById('rot').onchange=e=>ctl.autoRotate=e.target.checked;
document.getElementById('ghost').onchange=e=>{ghost.visible=ghostFill.visible=e.target.checked};
const ease=x=>x*x*(3-2*x);let u=0;
function resize(){const w=innerWidth,h=innerHeight;R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix()}
addEventListener('resize',resize);resize();apply(0);
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-last)/1000);last=now;
 if(playing){u+=dir*dt/4;if(u>=1){u=1;if(document.getElementById('loop').checked)dir=-1;else setPlay(false)}else if(u<=0){u=0;dir=1}tt=ease(Math.max(0,Math.min(1,u)));apply(tt)}
 ctl.update();R.render(scene,cam)}
requestAnimationFrame(loop);
})();
