(function(){
const doux = matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---------- rayonnage ---------- */
document.querySelectorAll('.rayonnage').forEach(r=>{
  const f=r.nextElementSibling, dos=[...r.querySelectorAll('.dos')];
  const voir=b=>{dos.forEach(d=>d.classList.toggle('vu',d===b));const d=b.dataset;
    f.innerHTML='<h2></h2><p></p><span></span><p class="meta"></p>';
    f.querySelector('h2').textContent=d.titre;f.querySelector('p').textContent=d.sujet+'.';
    f.querySelector('.meta').textContent=d.etat+', niveau '+d.niveau+(d.pages?', '+d.pages+' pages':'');
    const a=document.createElement('a');a.href=b.href;a.textContent=d.etat==='Disponible'?'Ouvrir le manuel':d.etat==='Prévu'?'Voir dans le catalogue':'Lire les chapitres parus';f.querySelector('span').replaceWith(a);};
  /* Un clic ouvre la page du volume ; le survol et le clavier mettent la fiche à jour. */
  dos.forEach(b=>['pointerenter','focus'].forEach(t=>b.addEventListener(t,()=>voir(b))));
  if(dos[0])voir(dos[0]);
});
/* ---------- filtres du catalogue ---------- */
document.querySelectorAll('.tri').forEach(t=>t.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  t.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
  document.querySelectorAll('.collection').forEach(c=>{let n=0;
    c.querySelectorAll('li').forEach(l=>{const ok=!b.value||l.dataset.etat===b.value;l.hidden=!ok;l.style.display=ok?'':'none';n+=ok;});c.hidden=!n;});
}));
/* ---------- figures ---------- */
const C={encre:'#1C2541',prune:'#5B3F8C',or:'#B0852A',vert:'#1F7A55',rouge:'#B0472F',grille:'#E6DFF0',axe:'#8a7ba6'};
const nb=(x,d=2)=>(Math.abs(x)<.5*10**-d?0:x).toFixed(d).replace('.',',').replace('-','\u2212');
function Plan(cv,x0,x1,y0,y1,ratio,egal){
  const g=cv.getContext('2d'),P={g};
  P.prep=()=>{const w=cv.clientWidth,h=Math.max(260,Math.round(w*ratio)),k=devicePixelRatio||1;
    cv.width=w*k;cv.height=h*k;cv.style.height=h+'px';g.setTransform(k,0,0,k,0,0);g.clearRect(0,0,w,h);P.w=w;P.h=h;
    P.x0=x0;P.x1=x1;P.y0=y0;P.y1=y1;
    if(egal){const u=h/(y1-y0),l=w/u/2;P.x0=-l;P.x1=l;}
    P.X=x=>(x-P.x0)/(P.x1-P.x0)*w;P.Y=y=>h-(y-P.y0)/(P.y1-P.y0)*h;P.ix=p=>P.x0+p/w*(P.x1-P.x0);P.iy=p=>P.y0+(h-p)/h*(P.y1-P.y0);};
  P.ligne=(a,b,c,d,col,l=1,t=[])=>{g.beginPath();g.moveTo(P.X(a),P.Y(b));g.lineTo(P.X(c),P.Y(d));g.strokeStyle=col;g.lineWidth=l;g.setLineDash(t);g.stroke();g.setLineDash([]);};
  P.courbe=(f,a,b,col,l=2.5)=>{g.beginPath();for(let i=0;i<=400;i++){const x=a+(b-a)*i/400,y=f(x);i?g.lineTo(P.X(x),P.Y(y)):g.moveTo(P.X(x),P.Y(y));}g.strokeStyle=col;g.lineWidth=l;g.stroke();};
  P.fleche=(x,y,col,l=3)=>{const X=P.X(x),Y=P.Y(y),X0=P.X(0),Y0=P.Y(0),t=Math.atan2(Y-Y0,X-X0);if(Math.hypot(X-X0,Y-Y0)<4)return;g.strokeStyle=g.fillStyle=col;g.lineWidth=l;g.beginPath();g.moveTo(X0,Y0);g.lineTo(X-9*Math.cos(t),Y-9*Math.sin(t));g.stroke();g.beginPath();g.moveTo(X,Y);g.lineTo(X-12*Math.cos(t-.4),Y-12*Math.sin(t-.4));g.lineTo(X-12*Math.cos(t+.4),Y-12*Math.sin(t+.4));g.fill();};
  P.point=(x,y,col,r=4)=>{g.beginPath();g.arc(P.X(x),P.Y(y),r,0,7);g.fillStyle=col;g.fill();};
  P.texte=(s,x,y,col,al='left',it=true)=>{g.font=(it?'italic ':'')+'17px "Libertinus Serif",serif';g.textAlign=al;g.lineWidth=4;g.strokeStyle='#fff';g.strokeText(s,x,y);g.fillStyle=col;g.fillText(s,x,y);};
  return P;}
const cadre=(el,regl)=>{el.innerHTML='<canvas role="img"></canvas><div class="regl">'+regl+'</div><p class="lecture" aria-live="polite"></p>';
  const q=s=>el.querySelector(s);return{q,cv:q('canvas'),dire:h=>{q('.lecture').innerHTML=h;},v:n=>+q('[name='+n+']').value};};
const curs=(n,lab,a,b,p,v)=>`<label>${lab} <input type="range" name="${n}" min="${a}" max="${b}" step="${p}" value="${v}"><output></output></label>`;
function lancer(el,o,dessin){const maj=()=>{el.querySelectorAll('label').forEach(l=>{const i=l.querySelector('input'),u=l.querySelector('output');if(i&&u)u.textContent=(i.dataset.f?window.MF[i.dataset.f](+i.value):nb(+i.value,(i.step.split('.')[1]||'').length));});dessin();};
  el.addEventListener('input',maj);new ResizeObserver(maj).observe(el);document.fonts&&document.fonts.ready.then(maj);maj();return maj;}
function jouer(btn,pas,fin){let id=0;const stop=()=>{cancelAnimationFrame(id);id=0;btn.textContent='Animer';};
  btn.addEventListener('click',()=>{if(id)return stop();btn.textContent='Arrêter';const t0=performance.now();const f=t=>{const s=(t-t0)/fin;pas(Math.min(1,s));if(s<1)id=requestAnimationFrame(f);else stop();};id=requestAnimationFrame(f);});}
const FIG={
 propre(el){let th=.35;const o=cadre(el,curs('a','a',-2,3,.1,2)+curs('b','b',-2,2,.1,1)+curs('c','c',-2,2,.1,1)+curs('d','d',-2,3,.1,2)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Un vecteur u et son image Au. Les directions propres sont en or.');
  const P=Plan(o.cv,-4,4,-3.3,3.3,.56,true);
  const maj=lancer(el,o,()=>{P.prep();const a=o.v('a'),b=o.v('b'),c=o.v('c'),d=o.v('d'),L=9;
   for(let k=-L;k<=L;k++){P.ligne(a*k-b*L,c*k-d*L,a*k+b*L,c*k+d*L,C.grille,1.5);P.ligne(-a*L+b*k,-c*L+d*k,a*L+b*k,c*L+d*k,C.grille,1.5);}
   P.ligne(-20,0,20,0,C.axe);P.ligne(0,-20,0,20,C.axe);
   const T=a+d,D=a*d-b*c,De=T*T-4*D;let txt,pr=[];
   if(De>=0){const s=Math.sqrt(De);[(T+s)/2,(T-s)/2].forEach((l,i)=>{let v=Math.abs(b)>1e-9?[b,l-a]:Math.abs(c)>1e-9?[l-d,c]:(i?[a>=d?0:1,a>=d?1:0]:[a>=d?1:0,a>=d?0:1]);const n=Math.hypot(...v);pr.push([l,v[0]/n,v[1]/n]);});
     if(Math.abs(b)<1e-9&&Math.abs(c)<1e-9&&Math.abs(a-d)<1e-9)txt=`Ici A = ${nb(a,1)} I : tout vecteur non nul est propre.`;
     else{pr.forEach(p=>P.ligne(-9*p[1],-9*p[2],9*p[1],9*p[2],C.or,2.5));
      txt=De<1e-9?`Une seule valeur propre, λ = ${nb(pr[0][0])}, et une seule direction propre : A n'est pas diagonalisable.`:`Valeurs propres : λ₁ = ${nb(pr[0][0])} et λ₂ = ${nb(pr[1][0])}. Leur somme est la trace (${nb(T,1)}), leur produit le déterminant (${nb(D)}).`;}}
   else txt=`Discriminant négatif : aucune direction réelle n'est conservée. Les valeurs propres sont complexes, ${nb(T/2)} ± ${nb(Math.sqrt(-De)/2)} i.`;
   P.g.beginPath();P.g.arc(P.X(0),P.Y(0),P.X(1)-P.X(0),0,7);P.g.strokeStyle=C.axe;P.g.setLineDash([3,4]);P.g.lineWidth=1;P.g.stroke();P.g.setLineDash([]);
   const ux=Math.cos(th),uy=Math.sin(th),vx=a*ux+b*uy,vy=c*ux+d*uy;
   const col=pr.some(p=>Math.abs(p[1]*uy-p[2]*ux)<.02);
   P.fleche(vx,vy,col?C.or:C.vert,4);P.fleche(ux,uy,C.prune,4);
   P.texte('u',P.X(ux)+8,P.Y(uy)-8,C.prune);P.texte('Au',Math.min(P.w-34,Math.max(8,P.X(vx)+10)),Math.min(P.h-10,Math.max(20,P.Y(vy)+4)),col?C.or:C.vert);
   o.dire(txt+(col?' <strong>u est sur une direction propre : Au lui est colinéaire.</strong>':''));});
  const pt=e=>{const r=o.cv.getBoundingClientRect();th=Math.atan2(P.iy(e.clientY-r.top),P.ix(e.clientX-r.left));maj();};
  let on=false;o.cv.addEventListener('pointerdown',e=>{on=true;o.cv.setPointerCapture(e.pointerId);pt(e);});o.cv.addEventListener('pointermove',e=>on&&pt(e));['pointerup','pointercancel'].forEach(k=>o.cv.addEventListener(k,()=>on=false));
  jouer(o.q('button'),s=>{th=.35+2*Math.PI*s;maj();},9000);},
 suite(el){const S={e:{n:'(1 + 1/n)ⁿ',f:n=>(1+1/n)**n,l:Math.E,y:[1.8,3.2]},a:{n:'(−1)ⁿ/n',f:n=>(n%2?-1:1)/n,l:0,y:[-1.1,1.1]},d:{n:'(−1)ⁿ',f:n=>n%2?-1:1,l:1,y:[-1.6,1.9]}};
  const o=cadre(el,`<label>Suite <select name="s">${Object.entries(S).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('')}</select></label>`+curs('e','ε',.02,.6,.01,.2));
  o.cv.setAttribute('aria-label','Termes de la suite et bande de largeur 2ε autour de la limite.');
  const P=Plan(o.cv,-3,62,0,1,.42);
  lancer(el,o,()=>{const s=S[o.q('select').value],e=o.v('e');P.prep();P.y0=s.y[0];P.y1=s.y[1];
   P.g.fillStyle='#E3F1EA';P.g.fillRect(0,P.Y(s.l+e),P.w,P.Y(s.l-e)-P.Y(s.l+e));P.ligne(P.x0,s.l,P.x1,s.l,C.vert,1.5,[6,5]);
   let N=0;for(let n=1;n<=4000;n++)if(Math.abs(s.f(n)-s.l)>=e)N=n;const ok=N<3999;
   if(ok&&N+1<=60)P.ligne(N+.5,P.y0,N+.5,P.y1,C.prune,1.5,[3,4]);
   for(let n=1;n<=60;n++)P.point(n,s.f(n),Math.abs(s.f(n)-s.l)<e?C.vert:C.rouge,P.w<500?2.6:4);
   P.texte('ℓ',8,P.Y(s.l)-6,C.vert);
   o.dire(ok?`Avec ε = ${nb(e)}, tous les termes sont dans la bande à partir de n = <strong>${N+1}</strong>.${N+1>60?' (Ce rang est au-delà des 60 termes dessinés.)':''} Réduisez ε : ce rang augmente, mais il existe toujours.`:`La suite prend sans fin la valeur −1. Pour ε = ${nb(e)}, <strong>aucun rang ne convient</strong> : 1 est une valeur d'adhérence, pas la limite.`);});},
 dichotomie(el){const z=p=>100/(p+1)-2*p,pe=(Math.sqrt(201)-1)/2,o=cadre(el,curs('k','étapes',0,10,1,0)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Demande et offre ; intervalle qui contient le prix d’équilibre après k étapes de dichotomie.');
  const P=Plan(o.cv,-.6,10.6,-3,34,.5);
  const maj=lancer(el,o,()=>{P.prep();const k=o.v('k');let a=0,b=10;for(let i=0;i<k;i++){const m=(a+b)/2;z(m)>0?a=m:b=m;}
   const L=Math.max(3,P.X(b)-P.X(a)),c=(P.X(a)+P.X(b))/2;P.g.fillStyle='#EDE7F6';P.g.fillRect(c-L/2,0,L,P.Y(0));
   P.ligne(-1,0,11,0,C.axe);P.ligne(0,-3,0,40,C.axe);P.courbe(p=>100/(p+1),1.6,10.4,C.prune);P.courbe(p=>2*p,0,10.4,C.vert);
   P.ligne(a,0,a,34,C.or,1.5);P.ligne(b,0,b,34,C.or,1.5);P.point(pe,2*pe,C.rouge,5);
   P.texte('demande D(p)',P.X(3.1)+8,P.Y(100/4.1)-4,C.prune);P.texte('offre S(p)',P.X(2.4)+10,P.Y(4.8)+18,C.vert);
   o.dire(`Après ${k} étape${k>1?'s':''} : ${nb(a,4)} ≤ p* ≤ ${nb(b,4)}. Longueur : 10/2<sup>${k}</sup> = ${nb(b-a,4)}. Valeur exacte : ${nb(pe,4)}.`);});
  jouer(o.q('button'),s=>{o.q('input').value=Math.round(10*s);maj();},7000);},
 cobweb(el){const o=cadre(el,curs('d','pente de l’offre δ',1,6,.5,2)+curs('p','prix de départ',11,20,.5,20)+curs('k','années',0,12,1,4)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Toile d’araignée : demande, offre et prix successifs.');
  const P=Plan(o.cv,4,25,-2,92,.55);
  const maj=lancer(el,o,()=>{P.prep();const d=o.v('d'),k=o.v('k'),D=p=>100-4*p,S=p=>40+d*(p-15);let p=o.v('p'),l=[p];
   P.ligne(4,0,26,0,C.axe);P.courbe(D,4,25,C.prune);P.courbe(S,4,25,C.vert);P.ligne(15,0,15,40,C.vert,1.2,[5,5]);
   for(let i=0;i<k;i++){const q=S(p),n=(100-q)/4;P.ligne(p,D(p),p,q,C.rouge,1.8);P.ligne(p,q,n,q,C.rouge,1.8);p=n;l.push(p);}
   P.point(l[0],D(l[0]),C.rouge,5);P.point(15,40,C.vert,5);P.texte('demande',P.X(5.4)+6,P.Y(100-4*5.4)-6,C.prune);P.texte('offre',P.X(5)+4,P.Y(S(5))-10,C.vert);P.texte('p* = 15',P.X(15)+6,P.Y(2),C.vert);
   const r=nb(-d/4,3),m=d<4?'<strong>Stable</strong> : |a| &lt; 1, le prix revient vers 15.':d>4?'<strong>Instable</strong> : |a| &gt; 1, le prix s’éloigne de 15.':'<strong>Cas limite</strong> : a = −1, le prix oscille sans fin entre deux valeurs.';
   o.dire(`Raison a = −δ/β = ${r}. Prix : ${l.slice(0,5).map(x=>nb(x,2)).join(' ; ')}${l.length>5?' ; …':'.'} ${m}`);});
  const kk=el.querySelector('input[name=k]');jouer(o.q('button'),s=>{kk.value=Math.round(12*s);maj();},7000);},
 gradient(el){const o=cadre(el,curs('h','pas η',.01,.16,.005,.1)+curs('m','inertie μ',0,.9,.05,0)+curs('k','étapes',0,20,1,4)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Descente de gradient sur la fonction J : points successifs et pente finale.');
  const B=29/14,J=b=>7*b*b-29*b+31,P=Plan(o.cv,-1.2,5.4,-6,62,.52);
  const maj=lancer(el,o,()=>{P.prep();const h=o.v('h'),m=o.v('m'),k=o.v('k'),l=[0];let a=0,b=0;
   for(let i=0;i<k;i++){const n=b-h*(14*b-29)+m*(b-a);a=b;b=n;l.push(b);}
   P.ligne(-2,0,6,0,C.axe);P.ligne(B,0,B,J(B),C.vert,1.2,[5,5]);P.courbe(J,-1.2,5.4,C.prune);
   for(let i=1;i<l.length;i++)P.ligne(l[i-1],J(l[i-1]),l[i],J(l[i]),C.or,1.4);
   l.forEach((x,i)=>P.point(x,J(x),i?C.rouge:C.or,i===l.length-1?5.5:3.5));P.point(B,J(B),C.vert,4);P.texte('J(β)',P.X(-.85),P.Y(J(-.75))+4,C.prune);P.texte('β̂',P.X(B)-5,P.Y(-4.5),C.vert);
   const s=14*h,lim=2*(1+m),t=s<lim-1e-9?'<strong>Converge</strong>':Math.abs(s-lim)<1e-9?'<strong>Cas limite</strong>':'<strong>Diverge</strong>';
   o.dire(`${t} : 14η = ${nb(s,2)}, limite 2(1+μ) = ${nb(lim,2)}. Après ${k} étape${k>1?'s':''}, β = ${Math.abs(b)<1e6?nb(b,4):'hors du cadre'} ; solution exacte 29/14 = ${nb(B,4)}.`);});
  const kk=el.querySelector('input[name=k]');jouer(o.q('button'),s=>{kk.value=Math.round(20*s);maj();},8000);},
 relu(el){const S={c:{n:'x²',f:x=>x*x,y:[-.12,1.12]},s:{n:'½ + ½ sin(2πx)',f:x=>.5+.5*Math.sin(2*Math.PI*x),y:[-.12,1.12]},r:{n:'√x',f:x=>Math.sqrt(Math.max(x,0)),y:[-.12,1.12]}};
  const o=cadre(el,`<label>Fonction <select name="s">${Object.entries(S).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('')}</select></label><label>Points <select name="q"><option value="r">réguliers</option><option value="c">serrés vers 0</option></select></label>`+curs('n','neurones',1,24,1,2)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Une fonction continue et son approximation affine par morceaux.');
  const P=Plan(o.cv,-.06,1.06,-.12,1.12,.55);
  const maj=lancer(el,o,()=>{P.prep();const F=S[o.q('select[name=s]').value].f,n=o.v('n'),pw=o.q('select[name=q]').value==='c'?2:1,t=[...Array(n+1)].map((_,i)=>(i/n)**pw),v=t.map(F);
   P.ligne(-1,0,2,0,C.axe);P.ligne(0,-1,0,2,C.axe);P.courbe(F,0,1,C.prune);
   for(let i=1;i<=n;i++)P.ligne(t[i-1],v[i-1],t[i],v[i],C.or,2.2);t.forEach((x,i)=>P.point(x,v[i],C.or,n>12?3:4.5));
   let e=0;for(let j=0;j<=4800;j++){const x=(j/4800)**2,i=Math.min(n-1,Math.floor(x**(1/pw)*n+1e-9)),g=v[i]+(x-t[i])/(t[i+1]-t[i])*(v[i+1]-v[i]);e=Math.max(e,Math.abs(F(x)-g));}
   o.dire(`Avec ${n} neurone${n>1?'s':''} dans la couche cachée, l'erreur maximale est ${nb(e,5)}. En violet, la fonction ; en or, le réseau.`);});
  const kk=el.querySelector('input[name=n]');jouer(o.q('button'),s=>{kk.value=1+Math.round(23*s);maj();},9000);},
 tangente(el){const f=x=>Math.log(x),x0=1.5,o=cadre(el,curs('h','h',.02,3,.02,2.2)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','La sécante tend vers la tangente à la courbe du logarithme.');
  const P=Plan(o.cv,-.4,5.4,-1.1,2.1,.46);
  const maj=lancer(el,o,()=>{P.prep();const h=o.v('h'),m=(f(x0+h)-f(x0))/h;P.ligne(-1,0,6,0,C.axe);P.ligne(0,-3,0,3,C.axe);
   const dr=(m,c,l,t)=>P.ligne(-1,f(x0)+m*(-1-x0),6,f(x0)+m*(6-x0),c,l,t);dr(1/x0,C.or,2.5);dr(m,C.vert,2,[7,5]);P.courbe(f,.2,5.4,C.prune);
   P.point(x0,f(x0),C.prune,5);P.point(x0+h,f(x0+h),C.vert,5);P.texte('y = ln x',P.w-14,P.Y(f(5.3))+26,C.prune,'right');
   o.dire(`Pente de la sécante : ${nb(m,4)}. Pente de la tangente : 1/x₀ = ${nb(1/x0,4)}. Écart : ${nb(Math.abs(m-1/x0),4)}.`);});
  jouer(o.q('button'),s=>{o.q('input').value=3-2.98*s;maj();},5000);},
 newton(el){const S={a:{n:'x³ + x − 1',f:x=>x**3+x-1,d:x=>3*x*x+1,v:[-1.1,2.1,-3.2,6],l:.6823278038280193},b:{n:'x³ − 2x + 2',f:x=>x**3-2*x+2,d:x=>3*x*x-2,v:[-2.4,2.1,-4,6],l:-1.7692923542386314}};
  const o=cadre(el,`<label>Équation <select name="s">${Object.entries(S).map(([k,s])=>`<option value="${k}">${s.n} = 0</option>`).join('')}</select></label>`+curs('a','x₀',-2,2,.05,1)+curs('n','pas',0,8,1,2)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','La méthode de Newton : chaque tangente donne le point suivant.');
  let k='a',P=Plan(o.cv,...S.a.v,.52);
  const sel=o.q('select'),kk=el.querySelector('input[name=n]');
  const maj=lancer(el,o,()=>{if(sel.value!==k){k=sel.value;P=Plan(o.cv,...S[k].v,.52);}P.prep();const F=S[k],n=o.v('n');let x=o.v('a');
   P.ligne(-9,0,9,0,C.axe);P.ligne(0,-9,0,9,C.axe);P.courbe(F.f,F.v[0],F.v[1],C.prune);
   for(let i=0;i<n;i++){const y=F.f(x),m=F.d(x);if(Math.abs(m)<1e-9)break;const z=x-y/m;P.ligne(x,0,x,y,C.axe,1,[4,4]);P.ligne(x,y,z,0,C.or,2);P.point(x,y,C.prune,4);x=z;}
   P.point(x,0,C.vert,5);const e=Math.abs(x-F.l);
   o.dire(`Après ${n} pas : x = ${nb(x,8)}. Solution : ${nb(F.l,8)}. Écart : ${e<1e-8?'moins de 0,00000001':nb(e,8)}.`);});
  jouer(o.q('button'),s=>{kk.value=Math.round(8*s);maj();},7000);},
 softmax(el){const N=['voiture','bus','marche'];
  const o=cadre(el,N.map((n,i)=>curs('s'+i,n,-3,3,.1,2-i)).join('')+curs('t','T',.1,5,.1,1)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Les probabilités softmax de trois choix, sous forme de barres.');
  const P=Plan(o.cv,-.6,2.6,-.16,1.12,.5),K=[C.prune,C.or,C.vert];
  const maj=lancer(el,o,()=>{P.prep();const T=o.v('t'),s=N.map((_,i)=>o.v('s'+i)),m=Math.max(...s),u=s.map(x=>Math.exp((x-m)/T)),z=u.reduce((a,b)=>a+b),p=u.map(x=>x/z);
   P.ligne(-.6,0,2.6,0,C.axe);P.ligne(-.6,1,2.6,1,C.axe,1,[4,4]);
   p.forEach((q,i)=>{const X=P.X(i-.3);P.g.fillStyle=K[i];P.g.fillRect(X,P.Y(q),P.X(i+.3)-X,P.Y(0)-P.Y(q));P.texte(nb(q,3),P.X(i),P.Y(q)-8,K[i],'center');P.texte(N[i],P.X(i),P.Y(0)+20,C.prune,'center');});
   o.dire(`Température ${nb(T,1)}. Voiture : ${nb(p[0],3)}. Bus : ${nb(p[1],3)}. Marche : ${nb(p[2],3)}. Rapport voiture/bus : ${nb(p[0]/p[1],3)}.`);});
  const t=el.querySelector('input[name=t]');jouer(o.q('button'),s=>{t.value=.1+4.9*s;maj();},7000);},
 taylor(el){const fa=n=>{let r=1;for(let i=2;i<=n;i++)r*=i;return r;};
  const S={e:{n:'eˣ',f:Math.exp,a:k=>1/fa(k)},s:{n:'sin x',f:Math.sin,a:k=>k%2?(k%4===1?1:-1)/fa(k):0},c:{n:'cos x',f:Math.cos,a:k=>k%2?0:(k%4?-1:1)/fa(k)},
   l:{n:'ln(1 + x)',f:x=>x>-1?Math.log(1+x):NaN,a:k=>k?(k%2?1:-1)/k:0,b:-.985},g:{n:'1/(1 − x)',f:x=>1/(1-x),a:()=>1,h:.92}};
  const o=cadre(el,`<label>Fonction <select name="s">${Object.entries(S).map(([k,s])=>`<option value="${k}">${s.n}</option>`).join('')}</select></label>`+curs('n','ordre',0,12,1,3)+curs('x','x',-6,6,.05,1)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Une fonction et son polynôme de Taylor en 0.');
  const P=Plan(o.cv,-6.3,6.3,-3.4,4.6,.55),sel=o.q('select'),kk=el.querySelector('input[name=n]');
  const maj=lancer(el,o,()=>{P.prep();const F=S[sel.value],n=o.v('n'),x=o.v('x'),p=t=>{let r=0;for(let k=n;k>=0;k--)r=r*t+F.a(k);return r;};
   P.ligne(-9,0,9,0,C.axe);P.ligne(0,-9,0,9,C.axe);P.courbe(F.f,F.b??-6.3,F.h??6.3,C.prune);P.courbe(p,-6.3,6.3,C.or,2);
   const y=F.f(x),q=p(x),ok=Number.isFinite(y)&&!(F.h&&x>=1);if(ok)P.point(x,y,C.prune,4.5);P.point(x,q,C.or,4.5);
   o.dire(ok?`En x = ${nb(x,2)} : fonction ${nb(y,5)}, polynôme ${nb(q,5)}, écart ${nb(Math.abs(y-q),5)}.`:`En x = ${nb(x,2)}, la fonction n'est pas définie, ou l'on a dépassé le point où elle explose. Le polynôme, lui, vaut ${nb(q,3)}.`);});
  jouer(o.q('button'),s=>{kk.value=Math.round(12*s);maj();},8000);},
 quadrature(el){const f=x=>4/(1+x*x),M={r:'rectangles à gauche',t:'trapèzes',s:'Simpson',h:'tirage au sort'};
  const o=cadre(el,`<label>Méthode <select name="s">${Object.entries(M).map(([k,n])=>`<option value="${k}"${k==='t'?' selected':''}>${n}</option>`).join('')}</select></label>`+curs('n','n',2,200,2,4)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Quatre façons de calculer pi comme une aire.');
  const P=Plan(o.cv,-.06,1.06,-.35,4.4,.52),sel=o.q('select'),kk=el.querySelector('input[name=n]');
  let g=20261223;const U=[...Array(200)].map(()=>{g=(g*48271)%2147483647;return g/2147483647;});
  const maj=lancer(el,o,()=>{P.prep();const n=o.v('n'),k=sel.value,h=1/n,c=P.g;let I=0;c.fillStyle='#CFE6DA';
   const aire=(a,b,q)=>{c.beginPath();c.moveTo(P.X(a),P.Y(0));for(let j=0;j<=12;j++){const x=a+(b-a)*j/12;c.lineTo(P.X(x),P.Y(q(x)));}c.lineTo(P.X(b),P.Y(0));c.closePath();c.fill();if(n<60){c.strokeStyle='#1F7A55';c.lineWidth=1;c.stroke();}};
   if(k==='h'){for(let i=0;i<n;i++){I+=f(U[i])/n;P.ligne(U[i],0,U[i],f(U[i]),C.vert,1);}}
   else if(k==='s'){for(let i=0;i<n;i+=2){const a=i*h,m=a+h,b=a+2*h,A=f(a),B=f(m),D=f(b);I+=h/3*(A+4*B+D);aire(a,b,x=>{const t=(x-m)/h;return B+t*(D-A)/2+t*t*(A+D-2*B)/2;});}}
   else for(let i=0;i<n;i++){const a=i*h,b=a+h;I+=h*(k==='r'?f(a):(f(a)+f(b))/2);aire(a,b,k==='r'?()=>f(a):x=>f(a)+(f(b)-f(a))*(x-a)/h);}
   P.ligne(-.06,0,1.06,0,C.axe);P.ligne(0,-1,0,5,C.axe);P.courbe(f,0,1,C.prune);
   const e=Math.abs(I-Math.PI);o.dire(`${M[k][0].toUpperCase()+M[k].slice(1)}, n = ${n} : ${nb(I,8)}. Écart avec π : ${e<1e-8?'moins de 0,00000001':nb(e,8)}.`);});
  jouer(o.q('button'),s=>{kk.value=2+2*Math.round(99*s*s);maj();},8000);},
 champ(el){const E={
   logistique:{n:"innovation : y' = y(1 − y)",f:(x,y)=>y*(1-y),b:[0,8,-.05,1.6],y0:.05,ex:y0=>x=>1/(1+(1-y0)/y0*Math.exp(-x))},
   solow:{n:"capital de Solow : y' = 0,24 y^(1/3) − 0,06 y",f:(x,y)=>.24*Math.cbrt(y)-.06*y,b:[0,80,-.4,13],y0:1,ex:y0=>x=>Math.pow(4+(Math.cbrt(y0*y0)-4)*Math.exp(-.04*x),1.5)},
   prix:{n:"prix : y' = 10 − 0,5 y",f:(x,y)=>10-.5*y,b:[0,12,-1,42],y0:4,ex:y0=>x=>20+(y0-20)*Math.exp(-x/2)},
   bulle:{n:"dette instable : y' = 0,02 y − 0,5",f:(x,y)=>.02*y-.5,b:[0,40,-3,130],y0:60,ex:y0=>x=>25+(y0-25)*Math.exp(.02*x)}};
  const o=cadre(el,`<label>Règle <select name="s" style="max-width:62vw">${Object.entries(E).map(([k,e])=>`<option value="${k}">${e.n}</option>`).join('')}</select></label>`+curs('d','départ (%)',2,98,1,4)+curs('n','pas',2,60,1,6)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label',"Champ de directions, solution exacte et méthode d'Euler.");
  const sel=o.q('select'),kk=el.querySelector('input[name=n]'),dd=el.querySelector('input[name=d]');
  sel.addEventListener('change',()=>{const e=E[sel.value];dd.value=Math.round(100*e.y0/e.b[3]);});
  dd.value=Math.round(100*E.logistique.y0/E.logistique.b[3]);
  const maj=lancer(el,o,()=>{const e=E[sel.value],[x0,x1,y0,y1]=e.b,m=(x1-x0)*.02,P=Plan(o.cv,x0-m,x1+m,y0,y1,.52);P.prep();
   const n=o.v('n'),d=o.v('d')/100*y1,ux=P.X(1)-P.X(0),uy=P.Y(0)-P.Y(1),c=P.g;
   c.strokeStyle='#B9AFCB';c.lineWidth=1.2;for(let i=0;i<22;i++)for(let j=0;j<12;j++){const x=x0+(x1-x0)*(i+.5)/22,y=y1*(j+.5)/12,a=Math.atan2(e.f(x,y)*uy,ux);c.beginPath();c.moveTo(P.X(x)-7*Math.cos(a),P.Y(y)+7*Math.sin(a));c.lineTo(P.X(x)+7*Math.cos(a),P.Y(y)-7*Math.sin(a));c.stroke();}
   P.ligne(x0-m,0,x1+m,0,C.axe);P.ligne(0,y0,0,y1,C.axe);const F=e.ex(d);P.courbe(F,x0,x1,C.prune);
   let x=x0,y=d,h=(x1-x0)/n;for(let k=0;k<n;k++){const z=y+h*e.f(x,y);P.ligne(x,y,x+h,z,C.vert,2);x+=h;y=z;}
   o.dire(`Départ ${nb(d,2)}. À la fin, solution exacte : ${nb(F(x1),3)} ; Euler avec ${n} pas : ${nb(y,3)}. Écart : ${nb(Math.abs(y-F(x1)),3)}.`);});
  sel.addEventListener('change',maj);jouer(o.q('button'),s=>{kk.value=2+Math.round(58*s*s);maj();},7000);},
 riemann(el){const f=x=>x**2.5,o=cadre(el,curs('n','n',2,80,1,8)+'<button type="button">Animer</button>');
  o.cv.setAttribute('aria-label','Sommes inférieure et supérieure sous la courbe de Lorenz L(p) = p puissance 2,5.');
  const P=Plan(o.cv,-.06,1.06,-.06,1.06,.52);
  const maj=lancer(el,o,()=>{P.prep();const n=o.v('n');let s=0,S=0;
   for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,X=P.X(a),W=P.X(b)-X;s+=f(a)/n;S+=f(b)/n;P.g.fillStyle='#F3DDD6';P.g.fillRect(X,P.Y(f(b)),W,P.Y(0)-P.Y(f(b)));P.g.fillStyle='#CFE6DA';P.g.fillRect(X,P.Y(f(a)),W,P.Y(0)-P.Y(f(a)));if(n<45){P.g.strokeStyle='#fff';P.g.lineWidth=1;P.g.strokeRect(X,P.Y(f(b)),W,P.Y(0)-P.Y(f(b)));}}
   P.ligne(-.06,0,1.06,0,C.axe);P.ligne(0,-.06,0,1.06,C.axe);P.ligne(0,0,1,1,C.or,1.5,[6,5]);P.courbe(f,0,1,C.prune);
   P.texte('L(p)',P.X(.8)+10,P.Y(f(.8))+22,C.prune);const I=2/7;
   o.dire(`Somme inférieure : ${nb(s,4)}. Somme supérieure : ${nb(S,4)}. Leur écart vaut 1/n = ${nb(1/n,4)}. L'intégrale vaut 2/7 ≈ ${nb(I,4)}, donc l'indice de Gini est 1 − 2 × 2/7 = 3/7 ≈ ${nb(3/7,4)}.`);});
  jouer(o.q('button'),s=>{o.q('input').value=Math.round(2+78*s*s);maj();},6000);}
};
document.querySelectorAll('.figure-vive[data-figure]').forEach(e=>FIG[e.dataset.figure]&&FIG[e.dataset.figure](e));
})();
