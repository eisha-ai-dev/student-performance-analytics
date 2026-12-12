/* Instrumented sorting algorithms (no Array.sort). run() returns sorted copy, metrics and optional steps. */
function SortingFactory(){
function run(name,data,key=x=>x,desc=false,rec=false){
 const a=data.slice(),m={comparisons:0,swaps:0,moves:0},steps=[];
 const log=(t,i,j,msg)=>{if(rec)steps.push({t,i,j,msg,arr:a.slice()})};
 const cmp=(x,y)=>{m.comparisons++;const kx=key(x),ky=key(y);const r=kx<ky?-1:kx>ky?1:0;return desc?-r:r};
 const swap=(i,j)=>{const t=a[i];a[i]=a[j];a[j]=t;m.swaps++;log('swap',i,j,`Swapped positions ${i+1} and ${j+1}.`)};
 const n=a.length;
 const algs={
  bubble(){for(let i=0;i<n-1;i++){let s=false;for(let j=0;j<n-1-i;j++){log('cmp',j,j+1,`Comparing positions ${j+1} and ${j+2}.`);if(cmp(a[j],a[j+1])>0){swap(j,j+1);s=true}}if(!s)break}},
  selection(){for(let i=0;i<n-1;i++){let k=i;for(let j=i+1;j<n;j++){log('cmp',j,k,`Looking for the smallest value; comparing ${j+1} with current best ${k+1}.`);if(cmp(a[j],a[k])<0)k=j}if(k!==i)swap(i,k)}},
  insertion(){for(let i=1;i<n;i++){const v=a[i];let j=i-1;while(j>=0){log('cmp',j,i,`Comparing the picked value with position ${j+1}.`);if(cmp(a[j],v)>0){a[j+1]=a[j];m.moves++;log('move',j+1,null,`Shifted a larger value to position ${j+2}.`);j--}else break}a[j+1]=v;m.moves++;log('move',j+1,null,`Inserted the value at position ${j+2}.`)}},
  merge(){const ms=(l,r)=>{if(l>=r)return;const mid=(l+r)>>1;ms(l,mid);ms(mid+1,r);const L=a.slice(l,mid+1),R=a.slice(mid+1,r+1);let i=0,j=0,k=l;
    while(i<L.length&&j<R.length){a[k++]=cmp(L[i],R[j])<=0?L[i++]:R[j++];m.moves++;log('merge',k-1,null,`Merging: wrote the smaller value to position ${k}.`)}
    while(i<L.length){a[k++]=L[i++];m.moves++;log('merge',k-1,null,`Copying the rest of the left half to position ${k}.`)}
    while(j<R.length){a[k++]=R[j++];m.moves++;log('merge',k-1,null,`Copying the rest of the right half to position ${k}.`)}};ms(0,n-1)},
  quick(){const qs=(l,h)=>{if(l>=h)return;const p=a[h];let i=l;for(let j=l;j<h;j++){log('pivot',j,h,`Pivot is position ${h+1}; comparing position ${j+1} with it.`);if(cmp(a[j],p)<0){if(i!==j)swap(i,j);i++}}if(i!==h)swap(i,h);qs(l,i-1);qs(i+1,h)};qs(0,n-1)}
 };
 if(!algs[name])throw new Error('Unknown algorithm: '+name);
 const t0=performance.now();algs[name]();const ms=performance.now()-t0;
 if(rec)steps.push({t:'done',arr:a.slice(),msg:'Sorting complete.'});
 return{sorted:a,...m,ms,steps};
}
return{run,names:{bubble:'Bubble Sort',selection:'Selection Sort',insertion:'Insertion Sort',merge:'Merge Sort',quick:'Quick Sort'}};
}
globalThis.Sorting=SortingFactory();
