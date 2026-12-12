/* Student model, grading scale and demo data. */
globalThis.Students=(()=>{
const SUBJECTS=['Data Structure','Software Engineering','Computer Organization and Assembly Languages','Entrepreneurship','Understanding of Holy Quran II / Fehm-ul-Quran','Multivariable Calculus','Ideology and Constitution of Pakistan']; // BSAI Semester 3 timetable
const GRADE_SCALE=[{g:'A',min:85},{g:'B',min:70},{g:'C',min:60},{g:'D',min:50},{g:'F',min:0}]; // configurable
const PASS_PERCENT=50;
const rank=g=>GRADE_SCALE.findIndex(x=>x.g===g);
function compute(s){const vals=SUBJECTS.map(k=>s.marks[k]);s.total=Math.round(vals.reduce((a,b)=>a+b,0)*100)/100;
 s.percentage=Math.round(s.total/(SUBJECTS.length*100)*10000)/100;
 s.grade=GRADE_SCALE.find(x=>s.percentage>=x.min).g;
 s.status=s.percentage<PASS_PERCENT?'Needs Academic Support':'On Track';return s}
function demo(){const first=['Ayesha','Bilal','Chloe','Daniel','Emma','Farhan','Grace','Hamza','Iris','Jamal','Kiran','Liam','Maya','Noah','Olivia','Parth','Quinn','Rania','Sam','Tara'];
 const last=['Rahman','Stone','Meyer','Ortiz','Khan','Lopez','Nguyen','Park','Hughes','Iqbal'];const depts=['Artificial Intelligence','Computer Science','Data Science','Information Technology'];
 let seed=7;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
 return first.map((f,i)=>{const base=38+rnd()*55;const marks={};SUBJECTS.forEach(k=>marks[k]=Math.max(0,Math.min(100,Math.round(base+(rnd()-.5)*24))));
  return compute({id:'DEMO-'+String(101+i),name:f+' '+last[(i*3)%10],department:depts[i%4],semester:1+(i%4),marks,isDemo:true,updated:Date.now()-i*3600e3})})}
return{SUBJECTS,GRADE_SCALE,PASS_PERCENT,compute,demo,rank};
})();
