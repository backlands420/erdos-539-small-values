// node CL_enum.js q nmax [out.json]
// Orderly enumeration of exact types: labellings l(i,j) (0 = zero vector) with <= q labels incl. 0,
// realisable in some Z^d with distinct labels = distinct vectors. Unbounded coordinates and d. Exact integers.
const fs=require('fs');const q=+process.argv[2],nmax=+process.argv[3],out=process.argv[4];const Q=q;// labels 0..q-1
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function norm(v){let g=0;for(const c of v)g=gcd(g,c);if(g>1)for(let k=0;k<v.length;k++)v[k]/=g;
  for(const c of v)if(Math.abs(c)>1e6)throw Error('big');return v}
function reduce(v,rows){v=v.slice();for(const r of rows){const c=v[r.p];if(c){const a=r.v[r.p];for(let k=1;k<Q;k++)v[k]=v[k]*a-r.v[k]*c;norm(v)}}return v}
function strictFM(rows){ // exists t with row.t>0 for all rows?
  for(let k=1;k<Q;k++){const P=[],N=[],Z=[];
    for(const r of rows)(r[k]>0?P:r[k]<0?N:Z).push(r);
    if(P.length&&N.length)for(const a of P)for(const b of N){const v=new Array(Q).fill(0);for(let m=1;m<Q;m++)v[m]=a[m]*-b[k]+b[m]*a[k];norm(v);if(v.every(c=>c===0))return false;Z.push(v)}
    rows=Z}
  return rows.length===0}
function positive(S,rows){const ine=[];const piv=new Set(rows.map(r=>r.p));
  for(let s=1;s<Q;s++)if(S>>s&1&&!piv.has(s)){const v=new Array(Q).fill(0);v[s]=1;ine.push(v)}
  for(const r of rows){const sg=r.v[r.p]>0?-1:1;const v=r.v.map(c=>c*sg);v[r.p]=0;
    if(!v.some(c=>c>0))return false; if(v.some(c=>c<0))ine.push(v)}
  return strictFM(ine)}
function addEq(sys,v){ // v over all labels; returns new sys or null
  const S=sys.S;let w=v.slice();w[0]=0;for(let k=1;k<Q;k++)if(!(S>>k&1))w[k]=0;
  w=reduce(w,sys.rows);let p=-1,pos=false,neg=false;
  for(let k=1;k<Q;k++){if(w[k]){if(p<0)p=k;if(w[k]>0)pos=true;else neg=true}}
  if(p<0)return sys;if(!(pos&&neg))return null;
  norm(w);const nr={v:w,p};const rows=sys.rows.map(r=>r.v[p]?{v:norm(r.v.map((c,k)=>c*w[p]-w[k]*r.v[p])),p:r.p}:r);rows.push(nr);
  return positive(S,rows)?{S,rows}:null}
function separates(list,m){ // labels 0..m pairwise distinct
  for(let a=0;a<=m;a++)for(let b=a+1;b<=m;b++){let ok=false;
    for(const s of list)if((s.S>>a&1)!==(s.S>>b&1)){ok=true;break}
    if(!ok)for(const s of list)if(a&&s.S>>a&1){const v=new Array(Q).fill(0);v[a]=1;v[b]=-1;if(reduce(v,s.rows).some(c=>c)){ok=true;break}}
    if(!ok)return false}
  return true}
// add pair (i,p) with a=l(p,i), b=l(i,p); L = matrix of old points; a0,b0 = labels for i=0
function step(list,L,i,a,b,a0,b0,m,m2){
  let base=list;
  for(let s=m+1;s<=m2;s++)base=base.concat(base.map(x=>({S:x.S|1<<s,rows:x.rows})));
  const v=new Array(Q).fill(0);
  if(i>0){v[a]++;v[b]--;v[a0]--;v[b0]++;v[L[i][0]]++;v[L[0][i]]--}
  const r=[];for(const x of base){if((x.S>>a&1)&&(x.S>>b&1))continue;
    if(i===0){r.push(x);continue}const y=addEq(x,v);if(y)r.push(y)}
  return r}
function build(L){let m=0,list=[{S:0,rows:[]}];const n=L.length; // from scratch, order given; labels need first-occurrence order in this scan
  for(let p=1;p<n;p++)for(let i=0;i<p;i++){const m2=Math.max(m,L[p][i],L[i][p]);list=step(list,L,i,L[p][i],L[i][p],L[p][0],L[0][p],m,m2);m=m2}
  return {m,list}}
// scan order: for p, for i<p: (p,i),(i,p)
function relabel(L){const n=L.length,map=new Array(16).fill(-1);map[0]=0;let c=0;let s='';for(let p=1;p<n;p++)for(let i=0;i<p;i++){for(const x of [L[p][i],L[i][p]]){if(map[x]<0)map[x]=++c;s+=map[x]}}return s}
function fromKey(s,n){const L=Array.from({length:n},()=>new Array(n).fill(0));let k=0;for(let p=1;p<n;p++)for(let i=0;i<p;i++){L[p][i]=+s[k++];L[i][p]=+s[k++]}return L}
function canon(L){const n=L.length,cnt=new Array(16).fill(0);for(let i=0;i<n;i++)for(let j=0;j<n;j++)if(i!==j)cnt[L[i][j]]++;
  const code=x=>x===0?0:cnt[x];let inv=[];
  for(let i=0;i<n;i++){const a=[];for(let j=0;j<n;j++)if(j!==i)a.push(String.fromCharCode(40+code(L[i][j]),40+code(L[j][i])));inv.push(a.sort().join(''))}
  for(let it=0;it<2;it++){const srt=[...new Set(inv)].sort();const id=inv.map(x=>srt.indexOf(x));
    inv=id.map((d,i)=>{const a=[];for(let j=0;j<n;j++)if(j!==i)a.push(String.fromCharCode(48+id[j],40+code(L[i][j]),40+code(L[j][i])));return String.fromCharCode(48+d)+a.sort().join('')})}
  const cl=[...new Set(inv)].sort().map(k=>inv.map((x,i)=>i).filter(i=>inv[i]===k));
  const slots=[];cl.forEach(c=>c.forEach(()=>slots.push(c)));
  let best=null;const perm=[],used=new Array(n).fill(false);
  // DFS with prefix pruning
  const map=new Array(16).fill(-1);map[0]=0;
  (function rec(d,c,s){
    if(best!==null){const t=best.slice(0,s.length);if(s>t)return}
    if(d===n){if(best===null||s<best)best=s;return}
    for(const x of slots[d])if(!used[x]){const undo=[];let cc=c,t=s;
      for(let i=0;i<d;i++)for(const y of [L[x][perm[i]],L[perm[i]][x]]){if(map[y]<0){map[y]=++cc;undo.push(y)}t+=map[y]}
      used[x]=true;perm[d]=x;rec(d+1,cc,t);used[x]=false;for(const y of undo)map[y]=-1}
  })(0,0,'');
  return best}
// table of realisable triples
const triOK=new Uint8Array(8**6);
(function gen(s,m){if(s.length===6){const L=fromKey(s,3);if([[0,1],[0,2],[1,2]].some(([i,j])=>L[i][j]===L[j][i]))return;const b=build(L);if(b.list.length&&separates(b.list,b.m))triOK[parseInt(s,8)]=1;return}
  for(let x=0;x<=Math.min(m+1,q-1);x++)gen(s+x,Math.max(m,x))})('',0);
function triKey(a,b,c,d,e,f){let k=0,c1=0;const mp=[0,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1,-1];for(const x of [a,b,c,d,e,f]){if(mp[x]<0)mp[x]=++c1;k=k*8+mp[x]}return k}
function* extend(key,n){const L=fromKey(key,n);const {m,list}=build(L);const A=[],B=[];
  const res=[];
  (function rec(i,m,list){
    if(i===n){const M=L.map((r,j)=>[...r,B[j]]);M.push([...A,0]);res.push(M);return}
    for(let a=0;a<=Math.min(m+1,q-1);a++){const ma=Math.max(m,a);
      for(let b=0;b<=Math.min(ma+1,q-1);b++){if(a===b)continue;
        let ok=true;for(let j=0;j<i&&ok;j++)if(!triOK[triKey(L[i][j],L[j][i],A[j],B[j],a,b)])ok=false;
        if(!ok)continue;const mb=Math.max(ma,b);
        A[i]=a;B[i]=b;const l2=step(list,L,i,a,b,A[0],B[0],m,mb);
        if(!l2.length||!separates(l2,mb))continue;
        rec(i+1,mb,l2)}}
  })(0,m,list);
  yield* res}
module.exports={canon,build,separates,fromKey,relabel};
if(require.main===module){
let cur=['10'];// n=2: l(1,0)=1,l(0,1)=0  comparable
const two=new Set();for(const s of ['10','01','12'])if(q>=3||s!=='12')two.add(canon(fromKey(s,2)));cur=[...two];
const lab=s=>Math.max(...s)+1;const res={};const t0=Date.now();
const show=(n,c)=>{const h={};c.forEach(s=>h[lab(s)]=(h[lab(s)]||0)+1);const T=new Set(c.map(s=>{const L=fromKey(s,n),M=L.map((r,i)=>r.map((_,j)=>L[j][i]));const u=canon(M);return s<u?s:u}));
 console.log(`q=${q} n=${n} types=${c.length} (mod transpose ${T.size}) by #labels ${JSON.stringify(h)} t=${(Date.now()-t0)/1000}s`)};
show(2,cur);res[2]=cur;
for(let n=2;n<nmax&&cur.length;n++){const S=new Set();let k=0;for(const s of cur){for(const M of extend(s,n))S.add(canon(M));if(++k%2000===0)console.log(`  ${k}/${cur.length} -> ${S.size} t=${(Date.now()-t0)/1000}`)}cur=[...S];show(n+1,cur);res[n+1]=cur;if(out)fs.writeFileSync(out,JSON.stringify(res))}
}
