import {node,shape as s,wood,gold,ink,lantern,batch,paving,glow,aqua,red} from './art'
export const walls:number[][]=[]
function wall(x:number,z:number,w:number,d:number){walls.push([x,z,w/2,d/2])}
export function blocked(x:number,z:number,r=.34){return Math.abs(x)>38-r||z< -6+r||z>120-r||walls.some(([a,b,w,d])=>Math.abs(x-a)<w+r&&Math.abs(z-b)<d+r)}
export function clear(x:number,z:number,X:number,Z:number){let n=Math.ceil(Math.hypot(X-x,Z-z)*5);for(let i=1;i<n;i++)if(blocked(x+(X-x)*i/n,z+(Z-z)*i/n,.03))return false;return true}
let stone='687475',tile='243c49',rust='872f20'
function roof(x:number,y:number,z:number,w:number,d:number){
for(let j=-1;j<=1;j++){
let a=j*w/3,h=y+j*j*.17
for(let k of [-1,1]){
let r=node(null,x+a,h,z+k*d/4)
r.rotation.z=j*.14;r.rotation.x=k*.38
s(r,0,0,0,w/3+.12,.22,d*.56,tile)
s(r,0,-.15,k*d*.245,w/3+.1,.21,.18,wood)
s(r,0,-.13,k*d*.27,w/3+.12,.041,.065,gold)
for(let i=0;i<w*1.8;i++)s(r,-w/6+i*.19,.12,0,.086,d*.565,.086,'435961',10).rotation.x=1.57
}
s(null,x+a,h+d*.102,z,w/3+.2,.31,.32,ink).rotation.z=j*.14}}
function gate(x:number,z:number){
for(let k of [-1,1]){
let a=x+k*3.6;wall(a,z,.55,.55)
s(null,a,2,z,.47,4,.47,rust,10)
for(let y of [.43,3.3,3.72])s(null,a,y,z,.6,.16,.6,gold,10)
s(null,a,.22,z,.84,.45,.84,stone)
s(null,a-k*.58,3.36,z,.19,1.68,.23,wood).rotation.z=-k*.85
lantern(null,a-k*.62,2.64,z-.28,1.65)}
s(null,x,3.88,z,9.8,.4,.5,wood);s(null,x,3.52,z,2.3,.82,.19,gold);s(null,x,3.52,z-.06,2.19,.73,.19,ink)
for(let i=-1;i<=1;i++)s(null,x+i*.5,3.52,z-.17,.24,.24,.03,gold).rotation.z=.785
roof(x,4.49,z,11,3.3)}
function house(x:number,z:number){
wall(x,z,9,7)
s(null,x,1.69,z,9,3.38,7,'af9980');s(null,x,.38,z,9.2,.76,7.2,stone)
for(let a of [-1,1]){
for(let j=-2;j<=2;j++){
s(null,x+j*2,1.8,z+a*3.55,.23,3.6,.24,wood)
s(null,x+j*2.25,1.8,z+a*3.59,1.43,j?1.35:3,.12,'382621')
if(j){s(null,x+j*2.25,1.8,z+a*3.63,1.25,1.18,.08,'c17b42')
for(let k=-2;k<=2;k++)s(null,x+j*2.25+k*.23,1.8,z+a*3.69,.054,1.24,.06,wood)}}
for(let y of [.9,2.61,3.15])s(null,x,y,z+a*3.62,9.26,.15,.19,wood)
lantern(null,x+a*1.4,2.36,z-4,1.35)}
roof(x,4.5,z,11,9.2)}
export function world(){
s(null,0,-.18,57,104,.34,157,'455558');paving()
for(let i=0;i<42;i++){
let a=i*2.4;s(null,Math.sin(a)*83,-8,56+Math.cos(a)*107,30+Math.random()*24,45+Math.random()*65,38,'425968',2).rotation.z=.28*Math.sin(i)}
gate(0,3);gate(0,89);gate(0,119)
for(let k of [-1,1]){
for(let z of [11,25,41,56,74,88,109])house(k*(z===11?11:z===25?16:29),z)
for(let i=0;i<120;i++){
let x=k*(34+Math.random()*6),z=Math.random()*125
if(i<42){x=k*(7+Math.random()*4);z=50+Math.random()*30}
let n=node(null,x,0,z),h=6+Math.random()*8;n.rotation.z=Math.random()*.35-.175
s(n,0,h/2,0,.14,h,.14,'36594a',7)
for(let j=0;j<6;j++){let y=h*(.43+j*.1);s(n,0,y,0,.156,.06,.156,'79805b',10)
s(n,j%2?.68:-.65,y+.4,0,2.17,.26,1.22,j%2?'2c544c':'49715a',1).rotation.z=j%2?.49:-.49}}
}
house(-17,39);house(18,46)
for(let k of [-1,1]){
s(null,4+k,1.4,24,.18,2.8,.18,wood);s(null,4+k*.5,1.97,24,1.1,.18,.18,wood)}
roof(4,3.12,24,4,2.85);wall(4,24,2.8,2.8)
for(let j=0;j<4;j++)for(let i=0;i<16;i++){let a=(i+j*.5)*Math.PI/8;s(null,4+Math.sin(a)*1.16,.13+j*.25,24+1.16*Math.cos(a),.5,.24,.37,j%2?stone:'546162').rotation.y=a}
s(null,4,.78,24,2,.05,2,'163e4f',10);s(null,4,1.5,24,.05,1.3,.05,gold)
for(let i=0;i<6;i++)s(null,17,.12+i*.21,41,4,.2,.82,wood)
function cart(x:number,z:number){
wall(x,z,2.6,1.6);s(null,x,.86,z,2.6,.97,1.5,wood)
for(let a of [-1,1]){s(null,x+a*.82,.5,z-.8,1,.14,1,ink,10).rotation.x=1.57;s(null,x+a*.6,1.48,z,.76,.72,.84,'b59365',1);s(null,x+a*.6,1.55,z-.42,.24,.43,.04,'f1d7a8')}}
cart(-4,9);cart(1,73)
for(let k of [-1,1]){
let x=k*21;wall(x,51,34,1);s(null,x,1.36,51,34,2.72,1,'80776c');s(null,x,2.8,51,34.5,.31,1.52,tile)
wall(k*21,83,34,1);s(null,k*21,.68,83,34,1.36,.45,wood)
s(null,k*23,.012,102,30,.04,8,'30747d')
for(let i=-8;i<=8;i++){s(null,k*7,.73,102+i*.58,.19,1.46,.19,rust);s(null,0,.04,102+i*.58,14,.1,.56,wood)}
s(null,k*7,1.42,102,.22,.18,10,wood)
s(null,k*5,1,110,.46,2,.46,wood,10);s(null,k*5,1.65,110,.54,.33,.54,red,10)}
lantern(null,2,1.6,87,2);s(null,2,.8,87,.14,1.6,.14,wood)
// Bờ tre, tán phong và những dải đá sẫm quanh đường làng.
for(let [x,z] of [[-9,17],[12,34],[-12,28],[-20,50],[16,90],[-13,114],[15,116],[-16,68]]){
wall(x,z,1,1)
let trunk=node(null,x,0,z)
s(trunk,.45,2.4,0,.76,5.4,.7,'382e29',5).rotation.z=-.21
for(let j=0;j<7;j++){
let a=j*2.4,n=node(trunk,.94,3.25+j*.26,0);n.rotation.y=a
s(n,1,1,0,.24,3.25,.27,'382e29',4).rotation.z=-.89
for(let i=0;i<5;i++)s(n,1.5+i*.38,1.7+Math.sin(i*4)*.38,Math.cos(i*3.6)*.9,3.1,.95,2.35,(j+i)%3===0?'9e4332':(i%2?'753127':'b85a34'),1)
}
for(let j=0;j<26;j++)s(trunk,Math.sin(j*7)*4,.014,Math.cos(j*3.78)*4,.18,.018,.082,'b85a34',1).rotation.y=j
}
for(let z of [8,22,36,58,73,91,108])for(let a of [-1,1]){
for(let j=0;j<12;j++)s(null,a*(32+Math.cos(j)*3),.4,z+j,4,2+Math.sin(j),3,'566365',1)
}
for(let a of [-1,1]){
for(let j=0;j<17;j++){
let z=7+j*2.5
s(null,a*3.5,.002,z,.19,.023,2.46,stone)
s(null,a*3.83,.004,z,.32,.022,2.48,'253740')
}
for(let z of [16,32,47,64,79,94]){
let x=a*5.65
s(null,x,.84,z,.19,1.77,.19,wood,10);s(null,x,.19,z,.55,.39,.55,stone)
lantern(null,x,1.78,z,1.22);s(null,x,2.14,z,.78,.18,.78,tile,4)
}
}
batch()
let pin=node(null,-2.14,2.68,2.6)
for(let j=0;j<4;j++){let n=node(pin);n.rotation.z=j*1.57;s(n,.08,.16,0,.18,.29,.045,j%2?red:glow).rotation.z=.42}
let plank=s(null,0,1.27,51,8,2.54,.48,wood),seal=s(null,0,1.03,83,8,2.06,.4,rust)
walls.push([0,51,4,.26],[0,83,4,.23])
return {pin,plank,seal}}
