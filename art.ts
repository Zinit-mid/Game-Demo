import {Engine,Scene,FreeCamera,HemisphericLight,DirectionalLight,PointLight,Vector3 as V,Color3 as C,Color4,MeshBuilder as B,Mesh,StandardMaterial,TransformNode,DynamicTexture} from '@babylonjs/core'
export {V}
export const canvas=document.querySelector('canvas')!, engine=new Engine(canvas,true),scene=new Scene(engine),cam=new FreeCamera('vai',new V(0,2,-5),scene)
cam.minZ=.06;cam.fov=.96
scene.clearColor=new Color4(.61,.75,.78,1);scene.fogMode=2;scene.fogDensity=.023;scene.fogColor=new C(.54,.68,.72)
const sky=new HemisphericLight('mây',new V(.3,1,-.3),scene);sky.intensity=1;sky.groundColor=new C(.34,.39,.48)
const sun=new DirectionalLight('trời',new V(-.6,-1,-.5),scene);sun.intensity=.8
export const light=new PointLight('đèn',new V(),scene);light.diffuse=new C(1,.47,.12);light.range=5
const mats=new Map<string,StandardMaterial>()
function paint(hex:string){
if(mats.has(hex))return mats.get(hex)!
let m=new StandardMaterial(hex,scene);m.diffuseColor=C.FromHexString('#'+hex);m.specularColor=new C(.045,.055,.062)
if(['ffba54','82fff2','ff5436','ffecaa'].includes(hex))m.emissiveColor=m.diffuseColor.scale(1.35)
if(hex==='081423')m.alpha=.4
mats.set(hex,m);return m}
export function put<T extends TransformNode>(m:T,p:TransformNode|null,x:number,y:number,z:number){m.parent=p;m.position.set(x,y,z);return m}
export const node=(p=null as TransformNode,x=0,y=0,z=0)=>put(new TransformNode('pivot',scene),p,x,y,z)
export function shape(p:TransformNode,x:number,y:number,z:number,w:number,h:number,d:number,c:string,k=0){
let m= k===1?B.CreateSphere('',{segments:6},scene):k?B.CreateCylinder('',{tessellation:12,diameterTop:k/10,diameterBottom:1,height:1},scene):B.CreateBox('',{},scene)
m.scaling.set(w,h,d);m.material=paint(c);return put(m,p,x,y,z)}
export const wood='502e25',gold='c18a43',ink='142132',glow='ffba54',aqua='82fff2',red='ff5436'
export function lantern(p:TransformNode,x:number,y:number,z:number,s=1){
let n=node(p,x,y,z);n.scaling.setAll(s)
shape(n,0,0,0,.35,.49,.35,glow,1)
for(let a of [-1,1])shape(n,0,a*.22,0,.25,.06,.25,wood,10)
for(let i=0;i<6;i++)shape(n,.17*Math.sin(i*1.047),0,.17*Math.cos(i*1.047),.018,.4,.018,gold)
shape(n,0,-.33,0,.035,.2,.035,'ae3624');return n}
export function person(x:number,z:number,color='285180',evil=false){
const root=node(null,x,0,z),body=node(root,0,.9,0),hair=evil?wood:'101626',skin=evil?'754333':'e6b995'
shape(root,0,.022,0,.94,.022,.72,'081423',1)
shape(body,0,.302,0,.43,.55,.29,color,13)
shape(body,0,-.116,0,.56,.45,.4,color,7)
shape(body,0,-.34,0,.57,.032,.412,gold,10)
shape(body,0,.082,0,.454,.112,.33,wood,10)
shape(body,0,.08,.17,.12,.09,.03,gold)
shape(body,0,.58,0,.145,.16,.145,skin,10)
let head=node(body,0,.78,0)
shape(head,0,0,0,.31,.39,.298,skin,1)
shape(head,0,.064,-.046,.36,.39,.348,hair,1)
shape(head,0,.256,-.045,.177,.168,.183,hair,1)
shape(head,0,.193,-.04,.195,.042,.19,gold,10)
shape(head,0,-.039,.145,.039,.055,.043,skin,1)
shape(head,0,-.092,.127,.062,.012,.021,wood)
let tail=shape(head,0,-.19,-.17,.233,.71,.149,hair,1)
let arms=[],legs=[],hands=[],knees=[]
for(let a of [-1,1]){
shape(head,a*.065,.004,.138,.056,.023,.018,evil?red:ink,1)
shape(head,a*.135,-.09,.056,.04,.34,.06,hair,1)
shape(body,a*.063,.36,.156,.075,.47,.034,'d5cfad').rotation.z=-a*.46
shape(body,a*.105,.32,-.143,.045,.5,.044,gold).rotation.z=-a*.45
let arm=node(body,a*.24,.49,0),hand=node(arm,0,-.3,0),leg=node(root,a*.121,.84,0),knee=node(leg,0,-.391,0)
arms.push(arm);legs.push(leg);hands.push(hand);knees.push(knee)
shape(arm,0,-.125,0,.195,.39,.202,color,9)
shape(arm,0,-.025,0,.211,.084,.23,gold,1)
shape(hand,0,-.11,0,.142,.29,.15,ink,12)
shape(hand,0,-.22,0,.16,.049,.17,gold,10)
shape(hand,0,-.307,0,.116,.154,.136,skin,1)
shape(leg,0,-.2,0,.182,.417,.21,ink,12)
shape(knee,0,-.169,0,.144,.385,.157,hair,12)
shape(knee,0,-.377,.047,.168,.134,.31,hair,1)
shape(knee,0,-.045,0,.185,.05,.191,wood,10)}
let sword=node(hands[1],0,-.31,0);sword.rotation.x=1.15
shape(sword,0,.58,0,evil?.25:.071,1.12,evil?.21:.025,evil?wood:'c3dfeb')
shape(sword,0,.13,0,.25,.05,.09,gold)
shape(sword,0,-.045,0,.052,.34,.05,wood,10)
shape(body,-.205,-.052,-.385,.07,.08,1,ink).rotation.x=-.38
let lamp=lantern(hands[0],0,-.52,0,.59);lamp.setEnabled(!evil)
return {root,body,lamp,pose(t:number,run:number,swing:number,lit:boolean,roll:number,jump:number){
let wave=Math.sin(t),lift=Math.sin(swing*Math.PI)
body.position.y=.9+.038*Math.abs(wave)*run+.009*Math.sin(t*.45)
body.rotation.set(run*.135+roll*.95,lift*1.47-.2*wave*run,-roll*.23)
tail.rotation.x=.19+run*.39+.1*wave
legs.forEach((l,i)=>{let a=i?1:-1;l.rotation.x=a*wave*run*.64+jump*a*.4+.47*roll
knees[i].rotation.x=-Math.max(0,a*Math.cos(t))*.85*run-roll*.85
arms[i].rotation.z=a*.205;arms[i].rotation.x=-a*wave*run*.52+(i?lift*1.86:lit?1.09:0)
hands[i].rotation.x=.25+(i?lift*.62:lit?.44:0)
})
lamp.rotation.x=-arms[0].rotation.x-hands[0].rotation.x
sword.rotation.x=1.18-lift*2.12
}}
}
export function batch(){
for(let m of mats.values()){
let list=scene.meshes.filter(o=>o.material===m&&o instanceof Mesh) as Mesh[]
if(list.length>1)Mesh.MergeMeshes(list,true,true)
}}
export function paving(){
let m=paint('455558'),tex=new DynamicTexture('đá',1024,scene,false),g=tex.getContext()
g.fillStyle='#27343a';g.fillRect(0,0,1024,1024)
for(let j=0;j<16;j++)for(let i=-1;i<8;i++){
let x=i*128+j%2*64,y=j*64,n=104+Math.random()*45
g.fillStyle='rgb('+n+','+(n+10)+','+(n+12)+')';g.fillRect(x+1,y+1,126,62)
g.fillStyle='#ffffff33';g.fillRect(x+3,y+2,121,2)}
for(let i=0;i<70000;i++){g.fillStyle=i%2?'#e8ffff18':'#0c272e30';g.fillRect(Math.random()*1024,Math.random()*1024,Math.random()*9,3)}
tex.wrapU=tex.wrapV=1;tex.update();tex.uScale=13;tex.vScale=19;tex.anisotropicFilteringLevel=4;m.diffuseColor=new C(.53,.65,.69);m.diffuseTexture=tex;m.specularColor=new C(.21,.25,.29);m.specularPower=18
}
export function rain(){
let a=[];for(let i=0;i<520;i++){let v=new V(Math.random()*28-14,Math.random()*12,Math.random()*28-14);a.push([v,v.add(new V(.05,-.29,0))])}
let r=B.CreateLineSystem('mưa',{lines:a},scene);r.color=new C(.78,.89,.96);r.alpha=.35;return r}
