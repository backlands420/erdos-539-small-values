// Exact decision of h(n) <= q (Erdos #539) by orderly enumeration of label matrices.
// node CLAUDE_h539.js q nmax
const {Worker,isMainThread,parentPort,workerData}=require('worker_threads');const fs=require('fs');
const q=isMainThread?+process.argv[2]:workerData.q, nmax=+process.argv[3]||20, NW=+process.argv[4]||6, ck=process.argv[5];
const m=q-1, NS=1<<m; // nonzero labels 1..m ; support S = bitmask of labels
const t0=Date.now();
const gcd=(a,b)=>{while(b){[a,b]=[b,a%b]}return a};
function norm(v){let g=0;for(const x of v)g=gcd(g,x);return g>1?v.map(x=>x/g):v}
const supp=v=>{let s=0;for(let i=0;i<m;i++)if(v[i])s|=1<<i;return s};
// rays: extreme rays of {d>=0, constraints}, support-minimal. Intersect with row.d=0
function cut(rays,row){
  const Z=[],P=[],N=[];
  for(const r of rays){let s=0;for(let i=0;i<m;i++)s+=row[i]*r[i];(s===0?Z:s>0?P:N).push([r,s])}
  if(!P.length&&!N.length)return rays;
  if(!P.length||!N.length)return []; // interior point violates the equality
  const c=Z.map(x=>x[0]);
  for(const[p,a]of P)for(const[r,b]of N)c.push(norm(p.map((x,i)=>x*-b+r[i]*a)));
  const ss=c.map(supp),out=[];
  for(let i=0;i<c.length;i++){let ok=true;for(let j=0;j<c.length&&ok;j++)if(i!==j&&(ss[j]&ss[i])===ss[j]&&(ss[j]!==ss[i]||j<i))ok=false;if(ok)out.push(c[i])}
  return out;
}
// state: k, L[i][j] labels, cones: array of [S, rays] (S feasible with full support)
function restrict(cones,a,b,row){ // a,b labels of (z,i),(i,z)
  const A=a?1<<(a-1):0,B=b?1<<(b-1):0,out=[];
  for(const[S,R]of cones){
    if((S&A)&&(S&B))continue;
    let R2=R;
    if(row){const r=row.map((x,i)=>(S>>i&1)?x:0);R2=cut(R,r);let u=0;for(const x of R2)u|=supp(x);if(u!==S)continue}
    out.push([S,R2]);
  }
  return out;
}
const sees=(cones,a,b)=>{const M=(a?1<<(a-1):0)|(b?1<<(b-1):0);return cones.some(([S])=>S&M)};
function labelsDistinct(cones,used){
  for(let a=1;a<=used;a++){
    if(!cones.some(([S])=>S>>(a-1)&1))return false;
    for(let b=1;b<a;b++)if(!cones.some(([S,R])=>R.some(r=>r[a-1]!==r[b-1])))return false;
  }return true;
}
function* perms(a,n=a.length){if(n<=1)yield a;else for(let i=0;i<n;i++){yield*perms(a,n-1);const j=n%2?0:i;[a[n-1],a[j]]=[a[j],a[n-1]]}}
function canon(L,k){
  // vertex invariant refinement then all perms within invariant classes
  const cnt=new Array(q).fill(0);for(let i=0;i<k;i++)for(let j=0;j<k;j++)if(i!==j)cnt[L[i][j]]++;
  const inv=x=>x===0?0:cnt[x]; // label multiplicity (0 special => negative)
  const code=x=>x===0?999:cnt[x];
  let col=[];for(let i=0;i<k;i++){const o=[],n=[];for(let j=0;j<k;j++)if(j!==i){o.push(code(L[i][j])*1000+code(L[j][i]))}o.sort((a,b)=>a-b);
    const rs=new Map();for(let j=0;j<k;j++)if(j!==i)rs.set(L[i][j],(rs.get(L[i][j])||0)+1);
    const cs=new Map();for(let j=0;j<k;j++)if(j!==i)cs.set(L[j][i],(cs.get(L[j][i])||0)+1);
    col.push(o.join()+'|'+[...rs.values()].sort().join('')+'|'+[...cs.values()].sort().join('')+'|'+(rs.get(0)||0)+','+(cs.get(0)||0))}
  for(let it=0;it<2;it++){const c2=[];for(let i=0;i<k;i++){const o=[];for(let j=0;j<k;j++)if(j!==i)o.push(code(L[i][j])+'/'+code(L[j][i])+'/'+col[j]);o.sort();c2.push(col[i]+'#'+o.join(';'))}
    const u=[...new Set(c2)].sort();col=c2.map(x=>String(u.indexOf(x)).padStart(2,'0'))}
  const cl=new Map();col.forEach((c,i)=>{if(!cl.has(c))cl.set(c,[]);cl.get(c).push(i)});
  const groups=[...cl.keys()].sort().map(c=>cl.get(c));
  let best=null;const p=[];
  (function rec(g){
    if(g===groups.length){
      const map=new Int8Array(q).fill(-1);map[0]=0;let nx=1,s='';
      for(let i=1;i<k;i++)for(let j=0;j<i;j++)for(const x of[L[p[i]][p[j]],L[p[j]][p[i]]]){if(map[x]<0)map[x]=nx++;s+=map[x]}
      if(best===null||s<best)best=s;return}
    for(const a of perms(groups[g].slice())){const l=p.length;p.push(...a);rec(g+1);p.length=l}
  })(0);
  return groups.map(g=>g.length).join('')+':'+best;
}
const unit=i=>{const v=new Array(m).fill(0);v[i]=1;return v};
const cones0=[];for(let S=0;S<NS;S++){const R=[];for(let i=0;i<m;i++)if(S>>i&1)R.push(unit(i));cones0.push([S,R])}
// table of realisable 3-point patterns, taken from this program's own level n=3
let TRI=null;
function tkey(...v){const m=new Map([[0,0]]);let k=0;for(const x of v){if(!m.has(x))m.set(x,m.size);k=k*8+m.get(x)}return k}
function setTri(level3){const T=new Set();for(const{L}of level3)for(const[x,y,z]of[[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]])T.add(tkey(L[y][x],L[x][y],L[z][x],L[x][z],L[z][y],L[y][z]));TRI=T}
function expand(st,next){let raw=0;
    const row1=[],col1=[]; // labels (z,i),(i,z)
    (function rec(i,used,cones){
      if(i===st.k){
        if(!labelsDistinct(cones,used))return;
        // all old pairs must stay separated
        for(let a=0;a<st.k;a++)for(let b=0;b<a;b++)if(!sees(cones,st.L[a][b],st.L[b][a]))return;
        raw++;
        const L=st.L.map((r,a)=>[...r,col1[a]]);L.push([...row1,0]);
        const c=canon(L,st.k+1);if(!next.has(c))next.set(c,{k:st.k+1,L,used,cones});return}
      for(let a=0;a<=Math.min(used+1,m);a++){const ua=Math.max(used,a);
        for(let b=0;b<=Math.min(ua+1,m);b++){
          if(a===b)continue; // equal labels would have disjoint equal supports -> both zero -> same point
          if(TRI){let ok=true;for(let j=0;j<i&&ok;j++)ok=TRI.has(tkey(st.L[i][j],st.L[j][i],row1[j],col1[j],a,b));if(!ok)continue} // every sub-triple must be a realisable 3-point pattern
          const ub=Math.max(ua,b);let row=null;
          if(i>0){ // (z-x_i) = (z-x_0) - (x_i-x_0)
            row=new Array(m).fill(0);const add=(l,s)=>{if(l)row[l-1]+=s};
            add(a,1);add(b,-1);add(row1[0],-1);add(col1[0],1);add(st.L[i][0],1);add(st.L[0][i],-1);
            if(row.every(x=>x===0))row=null}
          const c=restrict(cones,a,b,row);
          if(!sees(c,a,b))continue;
          row1[i]=a;col1[i]=b;rec(i+1,ub,c)}}
    })(0,st.used,st.cones);
  return raw;}

if(!isMainThread){parentPort.on('message',st=>{if(st.tri){TRI=new Set(st.tri);return}const nx=new Map();const raw=expand(st,nx);parentPort.postMessage([raw,[...nx]])})}
else (async()=>{
let level=[{k:1,L:[[0]],used:0,cones:cones0}];
if(ck&&fs.existsSync(ck))level=JSON.parse(fs.readFileSync(ck,'utf8'));
const ws=[];for(let i=0;i<NW;i++)ws.push(new Worker(__filename,{workerData:{q}}));
for(let k=level[0].k;k<nmax;k++){
  const next=new Map();let raw=0,at=0;
  await Promise.all(ws.map(w=>new Promise(res=>{
    const go=()=>{if(at>=level.length)return res();w.once('message',([r,ms])=>{raw+=r;for(const[c,v]of ms)if(!next.has(c))next.set(c,v);go()});w.postMessage(level[at++])};go()})));
  level=[...next.values()];
  if(k+1===3){setTri(level);for(const w of ws)w.postMessage({tri:[...TRI]})}
  const by={};for(const s of level)by[s.used+1]=(by[s.used+1]||0)+1;
  console.log(`q<=${q} n=${k+1}: types=${level.length} raw=${raw} by|D|=${JSON.stringify(by)} t=${((Date.now()-t0)/1000).toFixed(1)}s`);
  if(!level.length)break;
  if(ck)fs.writeFileSync(ck,JSON.stringify(level));
  if(level.length){const w=level.reduce((a,b)=>b.used<a.used?b:a);
    const rays=[...new Set(w.cones.flatMap(([S,R])=>R.map(r=>r.join())))].map(s=>s.split(',').map(Number));
    const pts=w.L.map((r,i)=>rays.map(d=>(i&&w.L[i][0]?d[w.L[i][0]-1]:0)-(i&&w.L[0][i]?d[w.L[0][i]-1]:0)));
    const mn=rays.map((_,c)=>Math.min(...pts.map(p=>p[c])));const P=pts.map(p=>p.map((x,c)=>x-mn[c]));
    const D=new Set();for(const x of P)for(const y of P)D.add(x.map((v,c)=>Math.max(0,v-y[c])).join());
    console.log('   witness |D|='+D.size+' (label count '+(w.used+1)+') '+JSON.stringify(P));}

}
process.exit(0)})();
