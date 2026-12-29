/* Athlète 3D animé. Corps : MakeHuman (CC0). Moteur : three.js (MIT).
   Chaque exercice décrit une pose pour k allant de 0 (bas du mouvement) à 1 (haut) ; la cinématique inverse place les membres. */
import * as T from "../vendor/three.js";
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z), rad=d=>d*Math.PI/180, mix=(a,b,k)=>a+(b-a)*k;
const perp=(a,n)=>a.clone().addScaledVector(n,-a.dot(n)).normalize();
const PAR={pelvis:null,spine1:"pelvis",spine2:"spine1",chest:"spine2",neck:"chest",head:"neck"};
for(const s of"LR")Object.assign(PAR,{["clav"+s]:"chest",["uarm"+s]:"clav"+s,["farm"+s]:"uarm"+s,["hand"+s]:"farm"+s,["thigh"+s]:"pelvis",["shin"+s]:"thigh"+s,["foot"+s]:"shin"+s});
let body=null;
async function load(){
  if(body)return body;
  const buf=await(await fetch(new URL("athlete.bin",import.meta.url))).arrayBuffer(),n=new DataView(buf).getUint32(0,true),h=JSON.parse(new TextDecoder().decode(new Uint8Array(buf,4,n)));
  let o=4+n;const q=new Int16Array(buf,o,h.v*3);o+=h.v*6+(h.v%2?2:0);const si=new Uint8Array(buf,o,h.v*4);o+=h.v*4;const sw=new Uint8Array(buf,o,h.v*4);o+=h.v*4;const mu=new Uint8Array(buf,o,h.v*4);o+=h.v*4;const ix=new Uint16Array(buf.slice(o,o+h.t*6));
  const pos=new Float32Array(h.v*3);for(let i=0;i<pos.length;i++)pos[i]=q[i]/16000;
  const J={};for(const k in h.joints)J[k]=V(...h.joints[k]);
  return body={h,pos,si,sw,mu,ix,J};
}
/* repère (rotation) dont l'axe principal suit d, et l'axe secondaire s */
const m4=new T.Matrix4();
const basis=(d,s)=>{const y=d.clone().normalize(),x=perp(s,y),z=x.clone().cross(y);return new T.Quaternion().setFromRotationMatrix(m4.makeBasis(x,y,z))};
const turn=(d0,s0,d1,s1)=>basis(d1,s1).multiply(basis(d0,s0).invert());

class Rig{
  constructor(b){
    this.J=b.J;this.names=b.h.bones;this.bones={};this.R={};this.P={};
    for(const n of this.names){const x=new T.Bone();x.name=n;x.matrixAutoUpdate=false;this.bones[n]=x;this.R[n]=new T.Quaternion();this.P[n]=b.J[n].clone()}
    const J=b.J;this.rest={};
    for(const s of"LR"){const u=J["farm"+s].clone().sub(J["uarm"+s]),f=J["hand"+s].clone().sub(J["farm"+s]),t=J["shin"+s].clone().sub(J["thigh"+s]),c=J["foot"+s].clone().sub(J["shin"+s]),g=s==="L"?1:-1;
      const fd=f.clone().normalize(),th=perp(V(-.5*g,.58,.64),fd),palm=th.clone().cross(fd).multiplyScalar(-g);
      this.rest[s]={u:u.clone().normalize(),lu:u.length(),f:fd,lf:f.length(),t:t.clone().normalize(),lt:t.length(),c:c.clone().normalize(),lc:c.length(),cu:perp(fd,u.clone().normalize()),cf:perp(u.clone().negate(),fd),th,palm}}
  }
  /* position posée d'un point de repos attaché à un os */
  at(bone,p){return p.clone().sub(this.J[bone]).applyQuaternion(this.R[bone]).add(this.P[bone])}
  child(n,q){const p=PAR[n];this.P[n]=this.at(p,this.J[n]);this.R[n]=q?q.clone().multiply(this.R[p]):this.R[p].clone()}
  pose(s){
    const X=V(1,0,0),pit=a=>new T.Quaternion().setFromAxisAngle(X,rad(a)),yaw=new T.Quaternion().setFromAxisAngle(V(0,1,0),rad(s.yaw||0));
    this.P.pelvis=s.pelvis.clone();this.R.pelvis=yaw.clone().multiply(pit(s.pitch||0));
    const ax=X.clone().applyQuaternion(yaw),bend=a=>new T.Quaternion().setFromAxisAngle(ax,rad(a)),b=s.bend||[0,0,0];
    this.child("spine1",bend(b[0]));this.child("spine2",bend(b[1]));this.child("chest",bend(b[2]));
    const tot=(s.pitch||0)+b[0]+b[1]+b[2],hd=(s.head??tot*.35)-tot;this.child("neck",bend(hd*.45));this.child("head",bend(hd*.55));
    for(const k of"LR")this.child("clav"+k,new T.Quaternion().setFromAxisAngle(V(0,0,1).applyQuaternion(this.R.chest),rad((s.shrug||0)*(k==="L"?1:-1))));
    for(const k of"LR"){this.child("uarm"+k);this.child("farm"+k);this.child("hand"+k);this.child("thigh"+k);this.child("shin"+k);this.child("foot"+k);const h=(s.hand||{})[k];if(h)this.arm(k,h);const f=(s.foot||{})[k];if(f)this.leg(k,f)}
    for(const n of this.names){const q=this.R[n],p=this.J[n].clone().negate().applyQuaternion(q).add(this.P[n]);this.bones[n].matrixWorld.compose(p,q,ONE)}
  }
  arm(k,h){
    const r=this.rest[k];this.child("uarm"+k);const S=this.P["uarm"+k],g=k==="L"?1:-1;let dir=h.dir?h.dir.clone().normalize():null,fd=dir||h.p.clone().sub(S).normalize(),E,Wp;
    const thumb=h.thumb;
    for(let i=0;i<(dir?1:5);i++){
      const th=perp(thumb,fd),palm=th.clone().cross(fd).multiplyScalar(-g);
      Wp=h.p.clone().addScaledVector(fd,-.088).addScaledVector(palm,-.03);
      const d=Wp.clone().sub(S);let L=d.length();const mx=(r.lu+r.lf)*.998;if(L>mx){d.multiplyScalar(mx/L);L=mx;Wp=S.clone().add(d)}
      const dn=d.clone().normalize(),a=Math.acos(Math.min(1,Math.max(-1,(r.lu**2+L*L-r.lf**2)/(2*r.lu*L)))),po=perp(h.pole,dn);
      E=S.clone().addScaledVector(dn,Math.cos(a)*r.lu).addScaledVector(po,Math.sin(a)*r.lu);if(!dir)fd=Wp.clone().sub(E).normalize();
    }
    const u=E.clone().sub(S).normalize(),f=Wp.clone().sub(E).normalize(),st=u.dot(f)>.995,cu=st?perp(h.pole.clone().negate(),u):perp(f,u),cf=st?perp(h.pole.clone().negate(),f):perp(u.clone().negate(),f);
    this.R["uarm"+k]=turn(r.u,r.cu,u,cu);this.P["farm"+k]=E;const qf=turn(r.f,r.cf,f,cf),qh=turn(r.f,r.th,fd,perp(thumb,fd));
    /* la moitié de la rotation du poignet passe dans l'avant-bras */
    const rel=turn(f,r.th.clone().applyQuaternion(qf),f,perp(thumb,f)),half=new T.Quaternion().slerp(rel,.55);
    this.R["farm"+k]=half.multiply(qf);this.P["hand"+k]=Wp;this.R["hand"+k]=qh;
  }
  leg(k,f){
    const r=this.rest[k];this.child("thigh"+k);const H=this.P["thigh"+k],A=f.p.clone(),d=A.clone().sub(H);let L=d.length();const mx=(r.lt+r.lc)*.999;if(L>mx){d.multiplyScalar(mx/L);L=mx;A.copy(H).add(d)}
    const dn=d.clone().normalize(),a=Math.acos(Math.min(1,Math.max(-1,(r.lt**2+L*L-r.lc**2)/(2*r.lt*L)))),po=perp(f.pole||V(0,0,1),dn),K=H.clone().addScaledVector(dn,Math.cos(a)*r.lt).addScaledVector(po,Math.sin(a)*r.lt);
    const t=K.clone().sub(H).normalize(),c=A.clone().sub(K).normalize(),fw=V(0,0,1);
    const s0t=perp(fw,r.t),s0c=perp(fw,r.c),bt=perp(po,t),bc=perp(po,c);
    this.R["thigh"+k]=turn(r.t,s0t,t,bt);this.P["shin"+k]=K;this.R["shin"+k]=turn(r.c,s0c,c,bc);this.P["foot"+k]=A;
    this.R["foot"+k]=new T.Quaternion().setFromAxisAngle(V(0,1,0),rad((f.out||0)*(k==="L"?1:-1))).multiply(new T.Quaternion().setFromAxisAngle(V(1,0,0),rad(f.pitch||0)));
  }
}
const ONE=V(1,1,1), side=fn=>({L:fn(1,"L"),R:fn(-1,"R")});

/* ---------- accessoires ---------- */
const MAT={};
function mats(){
  if(MAT.steel)return;const m=(c,r,me)=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:me});
  Object.assign(MAT,{steel:m(0xd5dae0,.28,.95),dark:m(0x1b1d21,.55,.35),pad:m(0x24272c,.75,.05),frame:m(0x4a4f57,.4,.7),rub:m(0x2a2d32,.62,.1),rim:m(0xb9c0c8,.35,.9),rope:m(0xe8eaed,.5,.3)});
}
const mesh=(g,m)=>{const x=new T.Mesh(g,m);x.castShadow=false;return x};
const rod=(r,l,m)=>{const x=mesh(new T.CylinderGeometry(r,r,l,20),m);x.rotation.z=Math.PI/2;const g=new T.Group();g.add(x);return g};
function plate(r,w){const g=new T.Group(),a=mesh(new T.CylinderGeometry(r,r,w,40),MAT.rub);a.rotation.z=Math.PI/2;g.add(a);for(const s of[-1,1]){const t=mesh(new T.TorusGeometry(r*.72,.005,8,40),MAT.rim);t.rotation.y=Math.PI/2;t.position.x=s*w/2;g.add(t);const c=mesh(new T.CylinderGeometry(r*.2,r*.2,w+.008,24),MAT.rim);c.rotation.z=Math.PI/2;g.add(c)}return g}
function barbell(len=2.05,r=.215){const g=new T.Group();g.add(rod(.014,len,MAT.steel));for(const s of[-1,1]){const k=rod(.025,.36,MAT.steel);k.position.x=s*(len/2-.18);g.add(k);const c=rod(.036,.03,MAT.steel);c.position.x=s*(len/2-.37);g.add(c);const a=plate(r,.055);a.position.x=s*(len/2-.32);g.add(a);const b=plate(r*.78,.04);b.position.x=s*(len/2-.265);g.add(b)}return g}
function ez(){const g=new T.Group();const p=[[-.6,0],[-.27,0],[-.2,.035],[-.1,-.02],[0,.02],[.1,-.02],[.2,.035],[.27,0],[.6,0]];for(let i=0;i<8;i++)g.add(link(V(p[i][0],0,p[i][1]),V(p[i+1][0],0,p[i+1][1]),.013,MAT.steel));for(const s of[-1,1]){const a=plate(.13,.05);a.position.x=s*.46;g.add(a)}return g}
function dumbbell(){const g=new T.Group();g.add(rod(.016,.3,MAT.steel));for(const s of[-1,1]){const a=mesh(new T.CylinderGeometry(.075,.075,.075,8),MAT.rub);a.rotation.z=Math.PI/2;a.position.x=s*.115;g.add(a);const b=mesh(new T.CylinderGeometry(.05,.05,.082,24),MAT.rim);b.rotation.z=Math.PI/2;b.position.x=s*.115;g.add(b)}return g}
function link(a,b,r,m){const d=b.clone().sub(a),x=mesh(new T.CylinderGeometry(r,r,1,14),m);x.userData={r};stretch(x,a,b);return x}
function stretch(x,a,b){const d=b.clone().sub(a);x.position.copy(a).addScaledVector(d,.5);x.scale.set(1,Math.max(.001,d.length()),1);x.quaternion.setFromUnitVectors(V(0,1,0),d.normalize())}
const box=(w,h,d,m,x=0,y=0,z=0)=>{const b=mesh(new T.BoxGeometry(w,h,d),m);b.position.set(x,y,z);return b};
/* banc : hauteur du coussin, inclinaison du dossier en degrés ; la tête est vers -z */
function bench(h=.44,inc=0){const g=new T.Group();if(inc){const s=box(.3,.07,.4,MAT.pad,0,h-.035,.2);g.add(s);const b=new T.Group();b.position.set(0,h-.035,.0);b.rotation.x=rad(inc);b.add(box(.3,.07,.86,MAT.pad,0,0,-.43));g.add(b);g.add(link(V(0,h-.07,-.05),V(0,.05,-.62),.025,MAT.frame),link(V(0,h+.2,-.42),V(0,.05,-.62),.022,MAT.frame))}else g.add(box(.3,.07,1.25,MAT.pad,0,h-.035,-.3));
  g.add(box(.42,.05,.06,MAT.frame,0,.025,inc?-.62:-.8),box(.42,.05,.06,MAT.frame,0,.025,.28),link(V(0,.04,.28),V(0,h-.07,.28),.025,MAT.frame));if(!inc)g.add(link(V(0,.04,-.8),V(0,h-.07,-.8),.025,MAT.frame));g.add(box(.05,.05,inc?.9:1.08,MAT.frame,0,.03,inc?-.17:-.26));return g}
function posts(z=0,h=2.05,w=1.12){const g=new T.Group();for(const s of[-1,1]){g.add(box(.06,h,.06,MAT.frame,s*w/2,h/2,z),box(.06,.05,.9,MAT.frame,s*w/2,.025,z+.1))}g.add(box(w,.06,.06,MAT.frame,0,h-.03,z));return g}
function tower(z=-.75,h=2.2){const g=new T.Group();g.add(box(.09,h,.09,MAT.frame,0,h/2,z),box(.55,.05,.6,MAT.frame,0,.025,z));for(let i=0;i<9;i++)g.add(box(.26,.045,.12,i<4?MAT.rub:MAT.dark,0,.12+i*.052,z+.1));return g}

/* ---------- exercices ---------- */
const AN=.074, foot=(x,z=0,o={})=>side(g=>({p:V(x*g,o.y??AN,z),out:o.out??12,pitch:o.pitch||0,pole:o.pole?V(o.pole.x*g,o.pole.y,o.pole.z):V(.22*g,.1,1)}));
const X1=g=>V(-g,0,0), bar=(c,w,pole,o={})=>side(g=>({p:c.clone().add(V(w*g,0,0)),thumb:V(o.sup?g:-g,0,0),pole:V(pole[0]*g,pole[1],pole[2])}));
const EX={
squat:{cam:[34,1.0,4.3,.92],prop(g){this.b=barbell();g.add(this.b,posts(-.5,2.1))},pose(k,r){
  const y=mix(.5,.945,k),p=mix(34,4,k),mk=z=>({pelvis:V(0,y,z),pitch:p,bend:[mix(4,0,k),mix(3,1,k),mix(3,2,k)],head:mix(4,0,k),foot:foot(.2,0,{out:18,pole:{x:.42,y:0,z:1}})});
  let s=mk(-.05);r.pose(s);const on=()=>r.at("chest",V(0,1.475,-.118));for(let i=0;i<2;i++){s=mk(s.pelvis.z+(.035-on().z));r.pose(s)}
  const c=on();s.hand=side(g=>({p:c.clone().add(V(.37*g,.0,.0)),thumb:V(-g,0,0),pole:V(.35*g,-1,-.75)}));r.pose(s);this.b.position.copy(c)}},
bench:{cam:[48,.95,4.1,.68,-.25],prop(g){this.b=barbell();g.add(this.b,bench());for(const s of[-1,1])g.add(box(.05,1.02,.05,MAT.frame,s*.62,.51,-.92),box(.05,.05,.5,MAT.frame,s*.62,.025,-.86));g.add(box(1.24,.05,.05,MAT.frame,0,.3,-.92))},pose(k,r){
  const s={pelvis:V(0,.555,.04),pitch:-88,bend:[-5,-4,8],head:-86,shrug:-4,foot:foot(.3,.42,{pole:{x:.35,y:1,z:.35}})};r.pose(s);const c=V(0,mix(.795,1.165,k),mix(-.37,-.46,k));s.hand=bar(c,.36,[.75,-1,.35]);r.pose(s);this.b.position.copy(c)}},
dbbench:{cam:[52,.95,3.3,.66,-.2],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,bench())},pose(k,r){
  const s={pelvis:V(0,.555,.04),pitch:-88,bend:[-5,-4,8],head:-86,shrug:-4,foot:foot(.3,.42,{pole:{x:.35,y:1,z:.35}})};s.hand=side(g=>({p:V(mix(.4,.17,k)*g,mix(.76,1.16,k),mix(-.36,-.45,k)),thumb:V(-g,0,.25),pole:V(.75*g,-1,.35)}));r.pose(s);place(this.d,s)}},
incline:{cam:[52,.9,3.3,.8,-.05],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,bench(.44,32))},pose(k,r){
  const s={pelvis:V(0,.56,.05),pitch:-52,bend:[-3,-4,2],head:-40,shrug:-3,foot:foot(.28,.5,{pole:{x:.3,y:1,z:.5}})};r.pose(s);const S=r.at("chest",V(0,1.43,0));s.hand=side(g=>({p:S.clone().add(V(mix(.37,.16,k)*g,mix(.02,.5,k),mix(.17,.1,k))),thumb:V(-g,0,.2),pole:V(.8*g,-1,.05)}));r.pose(s);place(this.d,s)}},
press:{cam:[30,1.25,4.4,1.14],prop(g){this.b=barbell();g.add(this.b)},pose(k,r){
  const s={pelvis:V(0,.955,-.01),pitch:mix(-5,0,k),bend:[-2,-2,mix(-3,2,k)],head:mix(-10,0,k),shrug:mix(0,12,k),foot:foot(.17)};r.pose(s);const y=mix(1.45,2.03,k),c=V(0,y,mix(.16,.03,Math.min(1,k*1.8)));s.hand=bar(c,.27,[.35,-1,.45]);r.pose(s);this.b.position.copy(c)}},
rdl:{cam:[60,.95,3.9,.86],prop(g){this.b=barbell();g.add(this.b)},pose(k,r){
  const p=mix(72,3,k),s={pelvis:V(0,mix(.845,.95,k),mix(-.27,-.01,k)),pitch:p,bend:[0,0,mix(-2,0,k)],head:mix(38,0,k),shrug:-3,foot:foot(.13,0,{out:6})};r.pose(s);const S=r.at("chest",V(0,1.44,0));const c=V(0,Math.max(.36,S.y-.63),mix(.115,.135,k));s.hand=bar(c,.24,[.3,0,-1]);r.pose(s);this.b.position.copy(c)}},
latpull:{cam:[208,1.35,3.9,1.16,.1],prop(g){g.add(tower(.62,2.35),box(.34,.07,.36,MAT.pad,0,.47,-.02),box(.4,.1,.12,MAT.pad,0,.73,.3),link(V(0,.05,-.02),V(0,.45,-.02),.03,MAT.frame),box(.09,.06,.75,MAT.frame,0,2.32,.3));this.b=new T.Group();this.b.add(rod(.014,1.0,MAT.steel));this.c=link(V(),V(0,1,0),.005,MAT.rope);g.add(this.b,this.c)},pose(k,r){
  const s={pelvis:V(0,.6,-.05),pitch:mix(-2,-16,k),bend:[0,-2,mix(0,-6,k)],head:mix(-14,-18,k),shrug:mix(16,-4,k),foot:foot(.2,.38,{pole:{x:.2,y:1,z:.3}})};const c=V(0,mix(1.70,1.31,k),mix(.05,.13,k));s.hand=bar(c,.42,[.8,-1,-.25]);r.pose(s);this.b.position.copy(c);stretch(this.c,c,V(0,2.3,.1))}},
row:{cam:[66,.85,3.8,.72,.42],prop(g){g.add(tower(1.35,1.9),box(.34,.07,.7,MAT.pad,0,.3,-.05),link(V(0,.03,-.05),V(0,.28,-.05),.03,MAT.frame),box(.5,.3,.04,MAT.frame,0,.3,.93));this.b=new T.Group();this.b.add(rod(.016,.24,MAT.steel));this.c=link(V(),V(0,1,0),.005,MAT.rope);g.add(this.b,this.c)},pose(k,r){
  const s={pelvis:V(0,.43,-.1),pitch:mix(22,-5,k),bend:[mix(5,0,k),mix(5,-1,k),mix(5,-4,k)],head:0,shrug:mix(6,-4,k),foot:foot(.13,.82,{y:.3,pitch:-62,out:4,pole:{x:.15,y:1,z:0}})};r.pose(s);const S=r.at("chest",V(0,1.44,0)),c=V(0,mix(.72,.68,k),mix(S.z+.6,.17,k));s.hand=side(g=>({p:c.clone().add(V(.07*g,0,0)),thumb:V(0,1,.1),pole:V(.25*g,-1,-.6)}));r.pose(s);this.b.position.copy(c);stretch(this.c,c.clone().add(V(0,0,.03)),V(0,.42,1.28))}},
dbrow:{cam:[62,.95,3.6,.78,.12],prop(g){this.d=[dumbbell()];const b=bench();b.position.set(-.28,0,.35);b.rotation.y=Math.PI;g.add(...this.d,b)},pose(k,r){
  const s={pelvis:V(0,.86,-.18),pitch:70,bend:[0,0,-2],head:40,foot:{L:{p:V(.2,AN,-.1),out:8,pole:V(.1,.1,1)},R:{p:V(-.27,.5,-.42),pitch:75,out:0,pole:V(-.05,-1,.6)}}};r.pose(s);const S=r.P.uarmL;s.hand={L:{p:V(.21,mix(S.y-.62,S.y-.2,k),mix(S.z-.02,S.z-.27,k)),thumb:V(0,.1,1),pole:V(.12,1,-.7)},R:{p:V(-.27,.5,.42),thumb:V(.3,0,1),pole:V(-.4,.2,-1),dir:V(0,-.45,1)}};r.pose(s);this.d[0].position.copy(s.hand.L.p);this.d[0].rotation.y=Math.PI/2}},
curl:{cam:[36,1.15,3.7,1.0],prop(g){this.b=ez();g.add(this.b)},pose(k,r){armCurl(this,k,r,.17,true)}},
hammer:{cam:[36,1.15,3.7,1.0],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d)},pose(k,r){armCurl(this,k,r,.225,false)}},
lateral:{cam:[16,1.15,4.1,.98],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d)},pose(k,r){
  const s={pelvis:V(0,.955,-.01),pitch:5,bend:[1,1,1],head:2,shrug:mix(-2,4,k),foot:foot(.14)};r.pose(s);const a=rad(mix(10,84,k));s.hand=side((g,n)=>{const S=r.P["uarm"+n];return{p:S.clone().add(V(Math.sin(a)*.6*g,-Math.cos(a)*.6,.1)),thumb:V(0,0,1),pole:V(.15*g,mix(.0,-.4,k),-1)}});r.pose(s);place(this.d,s,true)}},
pushdown:{cam:[52,1.15,4.2,1.06,.12],prop(g){g.add(tower(.72,2.25),box(.09,.06,.5,MAT.frame,0,2.2,.5));this.b=new T.Group();this.b.add(rod(.014,.42,MAT.steel));this.c=link(V(),V(0,1,0),.005,MAT.rope);g.add(this.b,this.c)},pose(k,r){
  const s={pelvis:V(0,.95,-.04),pitch:9,bend:[2,2,2],head:6,shrug:-3,foot:foot(.13)};r.pose(s);const S=r.P.uarmL,E=S.clone().add(V(.015,-.262,.03)),a=rad(mix(108,14,k)),c=V(0,E.y-Math.cos(a)*.352,E.z+Math.sin(a)*.352);s.hand=bar(c,.15,[.25,-.35,-1]);r.pose(s);this.b.position.copy(c);stretch(this.c,c,V(0,2.18,.4))}},
facepull:{cam:[52,1.35,4.0,1.06,.18],prop(g){g.add(tower(1.25,2.2));this.c=[link(V(),V(0,1,0),.008,MAT.rope),link(V(),V(0,1,0),.008,MAT.rope),link(V(),V(0,1,0),.005,MAT.rope)];g.add(...this.c)},pose(k,r){
  const s={pelvis:V(0,.95,-.12),pitch:mix(0,-5,k),bend:[0,0,mix(0,-4,k)],head:0,shrug:0,foot:side(g=>({p:V(.13*g,AN,g>0?.08:-.24),out:10,pole:V(.15*g,.1,1)}))};s.hand=side(g=>({p:V(mix(.07,.27,k)*g,mix(1.5,1.62,k),mix(.52,.1,k)),thumb:V(-.2*g,.4,-1),pole:V(1*g,mix(-.1,.1,k),-.35)}));r.pose(s);const j=V(0,1.55,mix(.72,.42,k));stretch(this.c[0],s.hand.L.p,j);stretch(this.c[1],s.hand.R.p,j);stretch(this.c[2],j,V(0,1.6,1.2))}},
split:{cam:[60,.95,3.9,.82,-.2],prop(g){this.d=[dumbbell(),dumbbell()];const b=bench();b.rotation.y=Math.PI/2;b.position.set(-.3,0,-.78);g.add(...this.d,b)},pose(k,r){
  const y=mix(.6,.9,k),s={pelvis:V(0,y,mix(-.03,.03,k)),pitch:mix(16,7,k),bend:[1,1,1],head:4,shrug:-3,foot:{L:{p:V(.1,AN,.2),out:4,pole:V(.12,.1,1)},R:{p:V(-.12,.53,-.7),pitch:mix(80,62,k),out:0,pole:V(-.08,-1,.75)}}};r.pose(s);s.hand=side((g,n)=>{const S=r.P["uarm"+n];return{p:V(S.x+.07*g,S.y-.62,S.z+.02),thumb:V(0,.05,1),pole:V(.2*g,0,-1)}});r.pose(s);place(this.d,s,true)}},
hipthrust:{cam:[58,.8,3.7,.5],prop(g){this.b=barbell();const b=bench(.4);b.rotation.y=Math.PI/2;b.position.set(-.3,0,-.58);g.add(this.b,b)},pose(k,r){
  const p=mix(-42,-90,k),s={pelvis:V(0,mix(.25,.475,k),mix(-.06,.0,k)),pitch:p,bend:[mix(4,0,k),mix(4,0,k),mix(4,6,k)],head:mix(-20,-55,k),foot:foot(.18,.46,{pole:{x:.2,y:1,z:.3}})};r.pose(s);const c=r.at("pelvis",V(0,.99,.135));s.hand=bar(c,.36,[.6,.3,-1]);r.pose(s);this.b.position.copy(c)}},
calf:{cam:[142,.8,4.1,.98],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,box(.62,.08,.26,MAT.dark,0,.04,.15))},pose(k,r){
  const up=mix(-.03,.115,k),pt=mix(-14,38,k),s={pelvis:V(0,.96+.08+up,.0),pitch:2,bend:[0,0,1],head:0,shrug:-3,foot:foot(.1,mix(-.005,.045,k),{y:AN+.08+up,pitch:pt,out:4})};r.pose(s);s.hand=side((g,n)=>{const S=r.P["uarm"+n];return{p:V(S.x+.07*g,S.y-.62,S.z+.02),thumb:V(0,.05,1),pole:V(.2*g,0,-1)}});r.pose(s);place(this.d,s,true)}},
pullup:{cam:[207,1.5,4.7,1.36],prop(g){g.add(posts(0,2.42,1.3));const b=rod(.017,1.3,MAT.steel);b.position.set(0,2.3,0);g.add(b)},pose(k,r){
  const c=V(0,2.3,0),py=mix(1.215,1.66,k),s={pelvis:V(0,py,mix(-.03,-.19,k)),pitch:mix(2,-9,k),bend:[-2,-2,mix(-2,-8,k)],head:mix(-12,-16,k),shrug:mix(20,-4,k),foot:side(g=>({p:V(.1*g,py-.74,-.36),pitch:50,out:0,pole:V(.1*g,.1,1)}))};s.hand=bar(c,.33,[.7,-1,mix(.1,.15,k)]);r.pose(s)}},
dips:{cam:[46,1.35,4.2,1.16],prop(g){for(const s of[-1,1])g.add(link(V(s*.27,1.12,-.35),V(s*.27,1.12,.3),.018,MAT.steel),box(.06,1.12,.06,MAT.frame,s*.27,.56,-.38),box(.06,.05,.75,MAT.frame,s*.27,.025,-.1));g.add(box(.6,.06,.06,MAT.frame,0,.4,-.38))},pose(k,r){
  const s={pitch:mix(20,8,k),bend:[2,2,3],head:6,shrug:mix(4,-6,k)};const py=mix(.93,1.21,k);Object.assign(s,{pelvis:V(0,py,mix(-.16,-.05,k)),foot:side(g=>({p:V(.08*g,py-.68,-.42),pitch:55,out:0,pole:V(.1*g,.1,1)})),hand:side(g=>({p:V(.27*g,1.14,.02),thumb:V(0,0,1),dir:V(0,-1,.12),pole:V(.35*g,.2,-1)}))});r.pose(s)}},
knee:{cam:[50,1.3,4.1,1.08],prop(g){g.add(box(.34,.62,.07,MAT.pad,0,1.42,-.2),box(.07,1.9,.07,MAT.frame,0,.95,-.28),box(.7,.05,.6,MAT.frame,0,.025,-.2));for(const s of[-1,1])g.add(box(.1,.06,.42,MAT.pad,s*.3,1.155,.03),box(.05,.05,.3,MAT.frame,s*.3,1.1,-.12),link(V(s*.3,1.13,.24),V(s*.3,1.32,.26),.014,MAT.steel))},pose(k,r){
  const s={pelvis:V(0,mix(.99,1.0,k),mix(-.02,.02,k)),pitch:mix(0,-20,k),bend:[mix(0,9,k),mix(0,7,k),mix(0,3,k)],head:4,shrug:7};r.pose(s);const a=rad(mix(2,108,k)),b=rad(mix(2,92,k));s.foot=side((g,n)=>{const H=r.P["thigh"+n],K=H.clone().add(V(.02*g,-Math.cos(a)*.44,Math.sin(a)*.44));return{p:K.add(V(0,-Math.cos(a-b)*.45,Math.sin(a-b)*.45)),pitch:mix(35,18,k),out:0,pole:V(.05*g,.3,1)}});s.hand=side(g=>({p:V(.3*g,1.27,.255),thumb:V(0,1,0),pole:V(.35*g,-.6,-1)}));r.pose(s)}}
};
function place(d,s,front){d.forEach((x,i)=>{const h=s.hand[i?"R":"L"];x.position.copy(h.p);x.quaternion.setFromUnitVectors(V(1,0,0),h.thumb.clone().normalize())})}
function armCurl(e,k,r,w,sup){const s={pelvis:V(0,.955,-.01),pitch:mix(3,-1,k),bend:[0,0,0],head:0,shrug:-3,foot:foot(.14)};r.pose(s);const S=r.P.uarmL,a=rad(mix(10,132,k)),E=V(w,S.y-.258,S.z+mix(.0,.06,k)),q=c=>V(w,E.y-Math.cos(a)*.352,E.z+Math.sin(a)*.352),c=q();
  s.hand=side(g=>({p:V(c.x*g,c.y,c.z),thumb:sup?V(g,0,0):V(0,Math.sin(a),Math.cos(a)),pole:V(.1*g,-.5,-1)}));r.pose(s);if(e.b){e.b.position.set(0,c.y,c.z);e.b.rotation.x=-a}else place(e.d,s)}
/* ---------- deuxième lot ---------- */
const LIE={pelvis:V(0,.555,.04),pitch:-88,bend:[-5,-4,8],head:-86,shrug:-4}, lieFoot=()=>foot(.3,.42,{pole:{x:.35,y:1,z:.35}});
const hang=(r,o=.07)=>side((g,n)=>{const S=r.P["uarm"+n];return{p:V(S.x+o*g,S.y-.62,S.z+.02),thumb:V(0,.05,1),pole:V(.2*g,0,-1)}});
Object.assign(EX,{
frontsquat:{cam:[40,1.0,4.3,.92],prop(g){this.b=barbell();g.add(this.b,posts(-.55,2.1))},pose(k,r){
  const y=mix(.48,.945,k),p=mix(20,2,k),mk=z=>({pelvis:V(0,y,z),pitch:p,bend:[mix(3,0,k),mix(2,0,k),mix(1,0,k)],head:0,foot:foot(.2,0,{out:20,pole:{x:.42,y:0,z:1}})});
  let s=mk(-.05);r.pose(s);const on=()=>r.at("chest",V(0,1.455,.135));for(let i=0;i<2;i++){s=mk(s.pelvis.z+(.06-on().z));r.pose(s)}
  const c=on();s.hand=side(g=>({p:c.clone().add(V(-.1*g,g>0?.075:.035,.0)),thumb:V(0,-.1,-1),pole:V(.25*g,.25,1)}));r.pose(s);this.b.position.copy(c)}},
goblet:{cam:[38,.95,3.9,.86],prop(g){this.d=[dumbbell()];g.add(...this.d)},pose(k,r){
  const y=mix(.47,.945,k),s={pelvis:V(0,y,mix(-.2,-.02,k)),pitch:mix(26,2,k),bend:[mix(3,0,k),mix(2,0,k),0],head:0,foot:foot(.21,0,{out:22,pole:{x:.5,y:0,z:1}})};r.pose(s);const c=r.at("chest",V(0,1.3,.235));s.hand=side(g=>({p:c.clone().add(V(.055*g,.03,0)),thumb:V(-.25*g,.3,-1),pole:V(.3*g,-1,.05)}));r.pose(s);this.d[0].position.copy(c);this.d[0].rotation.z=Math.PI/2}},
lunge:{cam:[62,.95,4.1,.92,-.1],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d)},pose(k,r){
  const s={pelvis:V(0,mix(.56,.945,k),mix(-.12,0,k)),pitch:mix(12,2,k),bend:[1,1,1],head:2,shrug:-3,foot:{L:{p:V(.1,AN,.16*(1-k)),out:5,pole:V(.12,.1,1)},R:{p:V(-.1,mix(.17,AN,k),mix(-.62,0,k)),pitch:mix(58,0,k),out:5,pole:V(-.08,mix(-.8,.1,k),1)}}};r.pose(s);s.hand=hang(r);r.pose(s);place(this.d,s)}},
stepup:{cam:[66,1.1,4.9,1.1,-.1],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,box(.62,.4,.42,MAT.dark,0,.2,.06),box(.64,.03,.44,MAT.rub,0,.415,.06))},pose(k,r){
  const s={pelvis:V(0,mix(.915,1.375,k),mix(-.27,.0,k)),pitch:mix(20,3,k),bend:[1,1,1],head:4,shrug:-3,foot:{L:{p:V(.1,.43+AN,.03),out:5,pole:V(.12,.1,1)},R:{p:V(-.1,mix(AN+.03,.43+AN,k)+Math.sin(k*Math.PI)*.07,mix(-.44,.03,k)),pitch:mix(16,0,k),out:4,pole:V(-.08,.1,1)}}};r.pose(s);s.hand=hang(r);r.pose(s);place(this.d,s)}},
deadlift:{cam:[56,.95,4.1,.8],prop(g){this.b=barbell();g.add(this.b)},pose(k,r){
  const s={pelvis:V(0,mix(.565,.95,k),mix(-.3,-.01,k)),pitch:mix(56,2,k),bend:[0,0,0],head:mix(26,0,k),shrug:-3,foot:foot(.13,0,{out:8})};r.pose(s);const S=r.at("chest",V(0,1.44,0)),c=V(0,Math.max(.217,S.y-.63),mix(.125,.135,k));s.hand=bar(c,.24,[.3,0,-1]);r.pose(s);this.b.position.copy(c)}},
dbrdl:{cam:[60,.95,3.7,.86],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d)},pose(k,r){
  const s={pelvis:V(0,mix(.845,.95,k),mix(-.27,-.01,k)),pitch:mix(72,3,k),bend:[0,0,mix(-2,0,k)],head:mix(38,0,k),shrug:-3,foot:foot(.12,0,{out:6})};r.pose(s);const S=r.at("chest",V(0,1.44,0)),c=V(0,Math.max(.36,S.y-.63),mix(.14,.15,k));s.hand=bar(c,.19,[.3,0,-1]);r.pose(s);place(this.d,s)}},
bbrow:{cam:[62,1.0,4.0,.86],prop(g){this.b=barbell();g.add(this.b)},pose(k,r){
  const s={pelvis:V(0,.87,-.21),pitch:mix(58,54,k),bend:[0,0,mix(0,-4,k)],head:30,shrug:mix(4,-6,k),foot:foot(.14,0,{out:8})};r.pose(s);const S=r.at("chest",V(0,1.44,0)),c=V(0,mix(S.y-.62,.905,k),mix(S.z-.03,.12,k));s.hand=bar(c,.29,[.45,.9,-.8]);r.pose(s);this.b.position.copy(c)}},
closelat:{cam:[208,1.35,3.9,1.16,.1],prop(g){EX.latpull.prop.call(this,g);this.b.clear();for(const s of[-1,1]){const h=link(V(s*.07,0,-.06),V(s*.07,0,.06),.014,MAT.steel);this.b.add(h,link(V(s*.07,0,0),V(0,.1,0),.008,MAT.steel))}},pose(k,r){
  const s={pelvis:V(0,.6,-.05),pitch:mix(-2,-17,k),bend:[0,-2,mix(0,-6,k)],head:mix(-14,-18,k),shrug:mix(16,-4,k),foot:foot(.2,.38,{pole:{x:.2,y:1,z:.3}})},c=V(0,mix(1.74,1.27,k),mix(.08,.15,k));s.hand=side(g=>({p:c.clone().add(V(.07*g,0,0)),thumb:V(0,.1,-1),pole:V(.3*g,-1,mix(.4,-.35,k))}));r.pose(s);this.b.position.copy(c);stretch(this.c,c.clone().add(V(0,.1,0)),V(0,2.3,.12))}},
straightarm:{cam:[60,1.2,4.3,1.06,.15],prop(g){g.add(tower(.95,2.25),box(.09,.06,.4,MAT.frame,0,2.2,.78));this.b=new T.Group();this.b.add(rod(.014,.5,MAT.steel));this.c=link(V(),V(0,1,0),.005,MAT.rope);g.add(this.b,this.c)},pose(k,r){
  const s={pelvis:V(0,.93,-.16),pitch:mix(30,16,k),bend:[2,2,2],head:10,shrug:mix(8,-4,k),foot:foot(.14,-.04)};r.pose(s);const S=r.P.uarmL,a=rad(mix(122,22,k)),c=V(0,S.y-Math.cos(a)*.6,S.z+Math.sin(a)*.6);s.hand=bar(c,.18,[.9,.2,-.5]);r.pose(s);this.b.position.copy(c);stretch(this.c,c,V(0,2.18,.65))}},
chinup:{cam:[152,1.5,4.7,1.36],prop(g){EX.pullup.prop.call(this,g)},pose(k,r){
  const c=V(0,2.3,0),py=mix(1.215,1.67,k),s={pelvis:V(0,py,mix(-.03,-.17,k)),pitch:mix(2,-9,k),bend:[-2,-2,mix(-2,-8,k)],head:mix(-12,-16,k),shrug:mix(20,-4,k),foot:side(g=>({p:V(.1*g,py-.74,-.36),pitch:50,out:0,pole:V(.1*g,.1,1)}))};s.hand=bar(c,.17,[.15,-1,mix(.4,.7,k)],{sup:1});r.pose(s)}},
inclinebar:{cam:[52,1.0,4.2,.82,-.05],prop(g){this.b=barbell();g.add(this.b,bench(.44,32));for(const s of[-1,1])g.add(box(.05,1.3,.05,MAT.frame,s*.62,.65,-.82),box(.05,.05,.5,MAT.frame,s*.62,.025,-.76))},pose(k,r){
  const s={pelvis:V(0,.56,.05),pitch:-52,bend:[-3,-4,2],head:-40,shrug:-3,foot:foot(.28,.5,{pole:{x:.3,y:1,z:.5}})};r.pose(s);const S=r.at("chest",V(0,1.43,0)),c=S.clone().add(V(0,mix(.12,.53,k),mix(.14,.08,k)));s.hand=bar(c,.33,[.7,-1,.15]);r.pose(s);this.b.position.copy(c)}},
fly:{cam:[40,1.05,3.8,.68,-.2],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,bench())},pose(k,r){
  const s={...LIE,foot:lieFoot()};s.hand=side(g=>{const a=rad(mix(4,78,k));return{p:V((.17+Math.cos(a)*.52)*g*mix(1,.62,k),.62+Math.sin(a)*.545,-.42),thumb:V(0,0,-1),pole:V(.6*g,-1,.1)}});r.pose(s);place(this.d,s)}},
closegrip:{cam:[48,.95,4.1,.68,-.25],prop(g){EX.bench.prop.call(this,g)},pose(k,r){
  const s={...LIE,foot:lieFoot()},c=V(0,mix(.79,1.17,k),mix(-.29,-.45,k));s.hand=bar(c,.19,[.3,-1,.75]);r.pose(s);this.b.position.copy(c)}},
pushup:{cam:[66,.8,4.0,.42,-.15],prop(g){for(const s of[-1,1]){const d=dumbbell();d.position.set(s*.27,.077,.4);g.add(d)}},pose(k,r){
  const t=rad(mix(8.5,24,k)),zf=-.98,s={pelvis:V(0,.14+.885*Math.sin(t),zf+.885*Math.cos(t)),pitch:90-t*180/Math.PI,bend:[-1,-1,-1],head:78,shrug:0,foot:side(g=>({p:V(.08*g,.14,zf),pitch:62,out:0,pole:V(.02*g,-1,.1)})),hand:side(g=>({p:V(.27*g,.077,.4),thumb:V(-g,0,0),pole:V(.8*g,.35,-1)}))};r.pose(s)}},
dbpress:{cam:[34,1.1,4.0,1.02],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,bench(.44,78))},pose(k,r){
  const s={pelvis:V(0,.56,.07),pitch:-9,bend:[-1,-1,0],head:-4,shrug:mix(0,10,k),foot:foot(.24,.48,{pole:{x:.3,y:1,z:.5}})};r.pose(s);const S=r.at("chest",V(0,1.43,0));s.hand=side(g=>({p:S.clone().add(V(mix(.36,.17,k)*g,mix(.1,.6,k),mix(.06,.03,k))),thumb:V(-g,0,.1),pole:V(.7*g,-1,.25)}));r.pose(s);place(this.d,s)}},
rearfly:{cam:[24,1.15,3.9,.92],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d)},pose(k,r){
  const s={pelvis:V(0,.87,-.24),pitch:66,bend:[0,0,mix(0,-3,k)],head:34,shrug:mix(2,-3,k),foot:foot(.14)};r.pose(s);const a=rad(mix(8,86,k));s.hand=side((g,n)=>{const S=r.P["uarm"+n];return{p:S.clone().add(V(Math.sin(a)*.57*g,-Math.cos(a)*.57,.05)),thumb:V(0,0,1),pole:V(.3*g,mix(.4,1,k),-.5)}});r.pose(s);place(this.d,s)}},
shrug:{cam:[208,1.15,3.7,1.02],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d)},pose(k,r){
  const s={pelvis:V(0,.955,-.01),pitch:2,bend:[0,0,1],head:0,shrug:mix(-7,20,k),foot:foot(.14)};r.pose(s);s.hand=hang(r,.08);r.pose(s);place(this.d,s)}},
skull:{cam:[60,.95,3.7,.72,-.3],prop(g){this.b=ez();g.add(this.b,bench())},pose(k,r){
  const s={...LIE,foot:lieFoot()};r.pose(s);const S=r.P.uarmL,a=rad(mix(112,8,k)),E=V(0,S.y+.258,S.z-.03),c=V(0,E.y+Math.cos(a)*.352,E.z-Math.sin(a)*.352);s.hand=bar(c,.15,[.12,1,.5]);r.pose(s);this.b.position.copy(c);this.b.rotation.x=a}},
overhead:{cam:[128,1.35,4.8,1.2],prop(g){this.d=[dumbbell()];g.add(...this.d)},pose(k,r){
  const s={pelvis:V(0,.955,-.01),pitch:-1,bend:[-1,-1,-1],head:4,shrug:12,foot:foot(.15)};r.pose(s);const S=r.P.uarmL,a=rad(mix(138,6,k)),E=V(0,S.y+.25,S.z+.05),c=V(0,E.y+Math.cos(a)*.35,E.z-Math.sin(a)*.35),d=V(0,Math.cos(a),-Math.sin(a));s.hand=side(g=>({p:c.clone().add(V(.045*g,0,0)),thumb:V(-g,.05,.05),pole:V(.25*g,1,.5)}));r.pose(s);this.d[0].position.copy(c).addScaledVector(d,.03);this.d[0].quaternion.setFromUnitVectors(V(1,0,0),d)}},
inclinecurl:{cam:[58,1.0,3.6,.86,-.1],prop(g){this.d=[dumbbell(),dumbbell()];g.add(...this.d,bench(.44,52))},pose(k,r){
  const s={pelvis:V(0,.56,.06),pitch:-34,bend:[-2,-2,1],head:-18,shrug:-2,foot:foot(.24,.52,{pole:{x:.3,y:1,z:.5}})};r.pose(s);const a=rad(mix(8,130,k));s.hand=side((g,n)=>{const S=r.P["uarm"+n];return{p:V(S.x+.08*g,S.y-.256-Math.cos(a)*.352,S.z-.02+Math.sin(a)*.352),thumb:V(g,0,0),pole:V(.12*g,-.6,-1)}});r.pose(s);place(this.d,s)}},
cablecurl:{cam:[52,1.15,4.2,.98,.15],prop(g){g.add(tower(.95,2.1));this.b=new T.Group();this.b.add(rod(.014,.5,MAT.steel));this.c=link(V(),V(0,1,0),.005,MAT.rope);g.add(this.b,this.c)},pose(k,r){armCurl(this,k,r,.17,true);stretch(this.c,this.b.position,V(0,.16,.86))}},
legraise:{cam:[48,1.4,4.9,1.32],prop(g){EX.pullup.prop.call(this,g)},pose(k,r){
  const c=V(0,2.3,0),s={pelvis:V(0,mix(1.215,1.235,k),mix(-.02,-.05,k)),pitch:mix(0,-24,k),bend:[mix(0,8,k),mix(0,7,k),0],head:0,shrug:18};r.pose(s);const a=rad(mix(3,96,k));s.foot=side((g,n)=>{const H=r.P["thigh"+n];return{p:H.clone().add(V(.02*g,-Math.cos(a)*.868,Math.sin(a)*.868)),pitch:mix(38,-52,k),out:0,pole:V(.02*g,mix(.2,1,k),1)}});s.hand=bar(c,.28,[.7,-1,.15]);r.pose(s)}},
cablecrunch:{cam:[58,1.1,4.2,.86,.15],prop(g){g.add(tower(1.05,2.25),box(.09,.06,.5,MAT.frame,0,2.2,.82),box(.6,.03,.75,MAT.pad,0,.015,-.12));this.c=[0,1,2].map(i=>link(V(),V(0,1,0),i<2?.008:.005,MAT.rope));g.add(...this.c)},pose(k,r){
  const s={pelvis:V(0,mix(.5,.485,k),mix(-.08,-.14,k)),pitch:mix(8,20,k),bend:[mix(0,24,k),mix(0,24,k),mix(0,18,k)],head:mix(14,98,k),shrug:2,foot:side(g=>({p:V(.11*g,.08,-.47),pitch:82,out:0,pole:V(.03*g,-.6,1)}))};r.pose(s);const f=V(0,0,1).applyQuaternion(r.R.head),u=V(0,1,0).applyQuaternion(r.R.head),c=r.P.head.clone().addScaledVector(f,.14).addScaledVector(u,.1);s.hand=side(g=>({p:c.clone().add(V(.12*g,0,0)),thumb:u.clone().multiplyScalar(-.3).add(V(0,-.1,-1)),pole:V(.35*g,-1,.35)}));r.pose(s);const j=c.clone().lerp(V(0,2.18,.62),.28);stretch(this.c[0],s.hand.L.p,j);stretch(this.c[1],s.hand.R.p,j);stretch(this.c[2],j,V(0,2.18,.62))}},
seatedcalf:{cam:[54,.85,3.6,.66,.1],prop(g){this.d=[dumbbell(),dumbbell()];const b=bench();b.rotation.y=Math.PI/2;b.position.set(.3,0,-.12);b.scale.set(1.1,1,1);g.add(...this.d,b,box(.62,.08,.24,MAT.dark,0,.04,.47))},pose(k,r){
  const up=mix(-.03,.1,k),s={pelvis:V(0,.555,-.1),pitch:4,bend:[2,2,2],head:4,shrug:-2,foot:foot(.13,mix(.33,.365,k),{y:AN+.08+up,pitch:mix(-14,36,k),out:3,pole:{x:.08,y:1,z:.6}})};r.pose(s);s.hand=side((g,n)=>({p:r.P["shin"+n].clone().add(V(0,.105,-.05)),thumb:V(-g,0,0),pole:V(.5*g,-.3,-1)}));r.pose(s);place(this.d,s)}}
});
/* tempo : descente 2,4 s, pause, montée 1,3 s, pause. up : l'effort va de k=0 à k=1 */
export const TEMPO={down:2.2,low:.35,up:1.2,high:.5};
export function phaseAt(t){const D=TEMPO,c=D.down+D.low+D.up+D.high;t%=c;const e=x=>x*x*(3-2*x);if(t<D.high)return{k:1,n:"hold"};t-=D.high;if(t<D.down)return{k:1-e(t/D.down),n:"down"};t-=D.down;if(t<D.low)return{k:0,n:"low"};t-=D.low;return{k:e(t/D.up),n:"up"}}
export const has=id=>!!EX[id];

/* ---------- vue ---------- */
export class Figure{
  static async make(canvas,o={}){const b=await load();return new Figure(canvas,b,o)}
  constructor(canvas,b,o){
    mats();this.o=o;this.canvas=canvas;const R=this.R=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:"high-performance",preserveDrawingBuffer:!!o.keep});R.setPixelRatio(Math.min(o.dpr||2,window.devicePixelRatio||1));R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.15;R.setClearColor(0,0);
    const S=this.S=new T.Scene();this.C=new T.PerspectiveCamera(30,1,.1,20);
    S.add(new T.HemisphereLight(0xffffff,0x24272d,1.25));const L=(c,i,x,y,z)=>{const l=new T.DirectionalLight(c,i);l.position.set(x,y,z);S.add(l)};L(0xffffff,2.3,2.2,3.4,2.6);L(0xcfe0ff,1.5,-3,2,-1.6);L(0xffffff,1.3,.5,2.5,-3.2);
    const g=this.g=new T.BufferGeometry();g.setAttribute("position",new T.BufferAttribute(b.pos,3));g.setAttribute("skinIndex",new T.BufferAttribute(new Uint16Array(b.si),4));g.setAttribute("skinWeight",new T.BufferAttribute(b.sw,4,true));g.setAttribute("color",new T.BufferAttribute(new Float32Array(b.h.v*3),3));g.setIndex(new T.BufferAttribute(b.ix,1));g.computeVertexNormals();
    this.b=b;this.rig=new Rig(b);const bones=b.h.bones.map(n=>this.rig.bones[n]),sk=new T.Skeleton(bones,bones.map(()=>new T.Matrix4()));
    const m=this.m=new T.SkinnedMesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.56,metalness:.08}));m.frustumCulled=false;m.bindMode="detached";m.bind(sk,new T.Matrix4());m.bindMatrixInverse.identity();S.add(m);
    const c=document.createElement("canvas");c.width=c.height=128;const x=c.getContext("2d"),gr=x.createRadialGradient(64,64,4,64,64,62);gr.addColorStop(0,"rgba(0,0,0,.62)");gr.addColorStop(1,"rgba(0,0,0,0)");x.fillStyle=gr;x.fillRect(0,0,128,128);
    const f=this.f=new T.Mesh(new T.CircleGeometry(1.15,40),new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false}));f.rotation.x=-Math.PI/2;f.position.y=.002;S.add(f);
    this.P=null;this.a=0;this.e=8;this.t=0;this.on=false;this.drag();
  }
  set(id,main,help,skin){
    const E=EX[id];if(!E)return false;if(this.P)this.S.remove(this.P);this.P=new T.Group();this.S.add(this.P);this.E=Object.create(E);this.E.prop(this.P);
    const c=skin||{},base=new T.Color(c.base||"#8d939c"),cloth=new T.Color(c.cloth||"#1d2025"),shoe=new T.Color(c.shoe||"#33373e"),hot=new T.Color(c.hot||"#e3202c"),warm=new T.Color(c.warm||"#b5615f"),co=this.g.attributes.color,G=this.b.h.groups,mu=this.b.mu,x=new T.Color();
    for(let i=0;i<this.b.h.v;i++){const n=G[mu[i*4]],s=mu[i*4+1]/255,h=mu[i*4+2];x.copy(h===1?cloth:h===2?shoe:base);if(h!==2){if(main.includes(n))x.lerp(hot,s*(h===1?.8:1));else if(help.includes(n))x.lerp(warm,s*(h===1?.45:.75))}co.setXYZ(i,x.r,x.g,x.b)}co.needsUpdate=true;
    this.a=E.cam[0];this.e=9;this.draw(1);return true;
  }
  size(){const w=this.canvas.clientWidth,h=this.canvas.clientHeight;if(!w||!h)return;if(w!==this.w||h!==this.h){this.w=w;this.h=h;this.R.setSize(w,h,false);this.C.aspect=w/h;this.C.updateProjectionMatrix()}}
  draw(k){
    if(!this.E)return;this.size();this.E.pose(k,this.rig);const sk=this.m.skeleton;sk.bones.forEach((b,i)=>b.matrixWorld.toArray(sk.boneMatrices,i*16));sk.update=()=>{if(sk.boneTexture)sk.boneTexture.needsUpdate=true};
    const c=this.E.cam,d=c[2]*(this.C.aspect<.95?.95/this.C.aspect:1)*(this.o.zoom||1),a=rad(this.a),e=rad(this.e),tg=V(0,c[3],c[4]||0);this.C.position.set(Math.sin(a)*Math.cos(e)*d,tg.y+Math.sin(e)*d,tg.z+Math.cos(a)*Math.cos(e)*d);this.C.lookAt(tg);this.R.render(this.S,this.C);
  }
  drag(){const c=this.canvas;let x=null,y;c.style.touchAction="pan-y";c.addEventListener("pointerdown",e=>{x=e.clientX;y=e.clientY;c.setPointerCapture(e.pointerId)});c.addEventListener("pointermove",e=>{if(x===null)return;this.a-=(e.clientX-x)*.55;this.e=Math.min(55,Math.max(-4,this.e+(e.clientY-y)*.2));x=e.clientX;y=e.clientY;if(!this.on)this.draw(1)});for(const n of["pointerup","pointercancel"])c.addEventListener(n,()=>x=null)}
  play(cb){if(this.on)return;this.on=true;let l=performance.now();const f=n=>{if(!this.on)return;if(!this.canvas.isConnected)return this.stop();this.t+=Math.min(.1,(n-l)/1000);l=n;const p=phaseAt(this.t);this.draw(p.k);cb&&cb(p.n);requestAnimationFrame(f)};requestAnimationFrame(f)}
  stop(){this.on=false}
  free(){this.stop();this.R.dispose();this.R.forceContextLoss?.();this.g.dispose()}
}
