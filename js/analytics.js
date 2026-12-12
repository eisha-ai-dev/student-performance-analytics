globalThis.Analytics=(()=>{
const avg=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;const r2=n=>Math.round(n*100)/100;
function summary(list){const p=list.map(s=>s.percentage);
 return{count:list.length,avg:r2(avg(p)),max:p.length?Math.max(...p):0,min:p.length?Math.min(...p):0,
  passing:list.filter(s=>s.percentage>=Students.PASS_PERCENT).length,support:list.filter(s=>s.percentage<Students.PASS_PERCENT).length}}
const gradeDist=l=>Students.GRADE_SCALE.map(x=>l.filter(s=>s.grade===x.g).length);
const subjectAvg=l=>Students.SUBJECTS.map(k=>r2(avg(l.map(s=>s.marks[k]))));
function groupAvg(l,f){const m=new Map();l.forEach(s=>{const k=s[f];(m.get(k)||m.set(k,[]).get(k)).push(s.percentage)});return[...m.entries()].sort((a,b)=>String(a[0]).localeCompare(String(b[0]))).map(([k,v])=>({k,avg:r2(avg(v)),n:v.length}))}
function scoreBuckets(l){const b=Array(10).fill(0);l.forEach(s=>b[Math.min(9,Math.floor(s.percentage/10))]++);return b}
return{summary,gradeDist,subjectAvg,groupAvg,scoreBuckets};
})();
