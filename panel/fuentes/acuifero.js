// Transferencia lineal 1D en un medio saturado homogéneo semiinfinito.
// Frontera de concentración por intervalos. Solución al escalón de Ogata y Banks.
// Evaluar exp(vx/D)erfc(z+) como exp(-z-²)erfcx(z+) evita desbordamiento.
(function(root){
'use strict';
const erfcx=x=>{
 const t=1/(1+0.5*x);
 return t*Math.exp(-1.26551223+t*(1.00002368+t*(.37409196+t*(.09678418+t*(-.18628806+t*(.27886807+t*(-1.13520398+t*(1.48851587+t*(-.82215223+t*.17087277)))))))));
};
function hydraulic(p){
 if(![p.K,p.i,p.ne,p.R,p.a,p.mix].every(Number.isFinite)||p.K<=0||p.i<=0||p.ne<=0||p.ne>1||p.R<1||p.a<=0||p.mix<0||p.mix>1)throw RangeError('K,i,ne,R,a,mix');
 const water=p.K*p.i/p.ne,v=water/p.R;
 return {water,v,D:p.a*v};
}
function step(x,t,h){
 if(t<=0)return 0;
 if(x===0)return 1;
 const l=2*Math.sqrt(h.D*t),z=(x-h.v*t)/l,b=(x+h.v*t)/l,e=Math.exp(-z*z);
 if(!e)return z<0?1:0;
 return Math.min(1,Math.max(0,(z<0?1:0)+.5*e*((z<0?-1:1)*erfcx(Math.abs(z))+erfcx(b))));
}
function profile(x,src,p){
 if(!(x>=0&&Number.isFinite(x))||src.length<2)throw RangeError('x,src');
 const h=hydraulic(p),travel=x/h.v, duration=src.at(-1)[0];
 const changes=[];let prev=0;
 for(let i=0;i<src.length;i++){
  const [t,c]=src[i];
  if(!Number.isFinite(t+c)||t<0||c<0||(i&&t<=src[i-1][0]))throw RangeError('t,c');
  const y=i===src.length-1?0:c;
  if(y!==prev)changes.push([t,y-prev]);prev=y;
 }
 const at=t=>{
  if(!p.mix||t<=0)return 0;
  let s=0;
  for(const [t0,y] of changes){if(t0>=t)break;s+=y*step(x,t-t0,h)}
  return Math.max(0,s*p.mix);
 };
 return {...h,travel,duration,at};
}
root.GWphysics={hydraulic,step,profile};
})(typeof window==='undefined'?module.exports:window);
