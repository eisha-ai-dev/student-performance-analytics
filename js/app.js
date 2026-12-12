/* Main controller: navigation, rendering, CRUD, lab, benchmark. */
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const VIEWS={dashboard:'Dashboard',students:'Students',add:'Add Student',results:'Academic Results',analytics:'Performance Analytics',search:'Search & Sort',lab:'DSA Algorithm Lab',bench:'Performance Benchmark',about:'About Project'};
const esc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let students=Storage2.load()||Students.demo();students.forEach(Students.compute);
const history=new DS.LinkedList(6),undo=new DS.Stack(),pending=new DS.Queue();let idMap=new Map(),editing=null,charts={};
function toast(m,t='info'){const d=document.createElement('div');d.className='toast t-'+t;d.textContent=m;$('#toasts').append(d);setTimeout(()=>d.remove(),3200)}
function confirmBox(msg){return new Promise(r=>{$('#dMsg').textContent=msg;const d=$('#dlg');$('#dOk').hidden=false;$('#dNo').textContent='Cancel';d.onclose=()=>r(false);d.showModal();$('#dOk').onclick=()=>{r(true);d.close()};$('#dNo').onclick=()=>{d.close();r(false)}})}
function persist(){if(!Storage2.save(students))toast('Could not save to browser storage.','warn');idMap=new Map(students.map(s=>[s.id.toLowerCase(),s]))}
function snapshot(){undo.push(JSON.stringify(students))}
function logAct(m){history.addFront(`${new Date().toLocaleTimeString()} - ${m}`)}
function chart(id,cfg){const el=$('#'+id);if(!el)return;if(charts[id])charts[id].destroy();$('#f-'+id)?.remove();el.hidden=false;
 try{charts[id]=new Chart(el,cfg)}catch(e){el.hidden=true;const D=cfg.data,mx=Math.max(1,...D.datasets.flatMap(d=>d.data));const f=document.createElement('div');f.id='f-'+id;
 f.innerHTML='<p class="muted">Offline chart view (Chart.js unavailable).</p>'+D.datasets.map(d=>D.labels.map((l,i)=>`<div class="fb"><span>${esc(D.datasets.length>1?d.label+' @ '+l:l)}</span><i style="width:${d.data[i]/mx*45}%"></i><b>${Math.round(d.data[i]*100)/100}</b></div>`).join('')).join('');el.after(f)}}
const badge=s=>`<span class="badge ${s.status==='On Track'?'b-ok':'b-warn'}">${s.status}</span>`;
const empty='<div class="empty">No records available yet. Add your first student to get started.</div>';
/* Navigation */
$('#nav').innerHTML=Object.entries(VIEWS).map(([k,v])=>`<button data-go="${k}">${v}</button>`).join('');
function go(v){$$('.view').forEach(e=>e.classList.toggle('on',e.id==='v-'+v));$$('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.go===v));$('#title').textContent=VIEWS[v];$('#sidebar').classList.remove('open');render(v)}
document.addEventListener('click',e=>{const g=e.target.closest('[data-go]');if(g){if(g.dataset.go==='add')clearForm();go(g.dataset.go)}});
$('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
/* Rendering */
function render(v){({dashboard,students:renderStudents,add:()=>{},results,analytics,search:()=>{},lab:renderLabStatic,bench:()=>{},about}[v]||(()=>{}))()}
function renderAll(){render($('.view.on').id.slice(2))}
function dashboard(){const s=Analytics.summary(students);
 $('#kpis').innerHTML=[['Total students',s.count],['Average class marks',s.avg+'%'],['Highest score',s.count?s.max+'%':'—'],['Lowest score',s.count?s.min+'%':'—'],['Passing students',s.passing],['Need academic support',s.support]].map(k=>`<div class="kpi"><b>${k[1]}</b><span>${k[0]}</span></div>`).join('');
 const mini=l=>l.length?l.map(x=>`<div class="mini"><span>${esc(x.name)}${x.isDemo?' <span class="badge demo">demo</span>':''}</span><b>${x.percentage}%</b></div>`).join(''):'<div class="empty">Nobody here right now.</div>';
 const byPct=Sorting.run('merge',students,x=>x.percentage,true).sorted;
 $('#top').innerHTML=students.length?mini(byPct.slice(0,5)):empty;$('#support').innerHTML=mini(byPct.filter(x=>x.percentage<Students.PASS_PERCENT).slice(-5).reverse());
 $('#recent').innerHTML=history.toArray().map(x=>`<li>${esc(x)}</li>`).join('')||'<li>No recent activity.</li>';
 chart('cGrade',{type:'doughnut',data:{labels:Students.GRADE_SCALE.map(g=>'Grade '+g.g),datasets:[{data:Analytics.gradeDist(students),backgroundColor:['#16a34a','#0d9488','#3b82f6','#d97706','#b91c1c']}]}});
 chart('cSubj',{type:'bar',data:{labels:Students.SUBJECTS,datasets:[{label:'Average marks',data:Analytics.subjectAvg(students),backgroundColor:'#7c3aed'}]},options:{scales:{y:{min:0,max:100}}}})}
function filtered(){const d=$('#fDept').value,m=$('#fSem').value,g=$('#fGrade').value,q=$('#quick').value.toLowerCase();
 return students.filter(s=>(!d||s.department===d)&&(!m||String(s.semester)===m)&&(!g||s.grade===g)&&(!q||s.name.toLowerCase().includes(q)||s.id.toLowerCase().includes(q)))}
function fillFilters(){const keep=[$('#fDept').value,$('#fSem').value,$('#fGrade').value];
 const opt=(l,a)=>`<option value="">${l}</option>`+a.map(x=>`<option>${x}</option>`).join('');
 $('#fDept').innerHTML=opt('All departments',[...new Set(students.map(s=>s.department))]);$('#fSem').innerHTML=opt('All semesters',[1,2,3,4,5,6,7,8]);$('#fGrade').innerHTML=opt('All grades',Students.GRADE_SCALE.map(g=>g.g));
 [$('#fDept').value,$('#fSem').value,$('#fGrade').value]=keep}
function renderStudents(){const key=$('#sKey').value,desc=$('#sOrd').value==='desc';
 const kf=key==='grade'?s=>Students.rank(s.grade):key==='name'||key==='id'?s=>s[key].toLowerCase():s=>s[key];
 const rows=Sorting.run('merge',filtered(),kf,key==='grade'?!desc:desc).sorted;
 $('#tStudents').innerHTML=rows.length?`<tr><th>ID</th><th>Name</th><th>Department</th><th>Sem</th><th>Total</th><th>%</th><th>Grade</th><th>Status</th><th></th></tr>`+rows.map(s=>`<tr><td>${esc(s.id)} ${s.isDemo?'<span class="badge demo">demo</span>':''}</td><td>${esc(s.name)}</td><td>${esc(s.department)}</td><td>${s.semester}</td><td>${s.total}</td><td>${s.percentage}</td><td>${s.grade}</td><td>${badge(s)}</td><td><button class="btn sm ghost" data-a="view" data-id="${esc(s.id)}">View</button> <button class="btn sm" data-a="edit" data-id="${esc(s.id)}">Edit</button> <button class="btn sm danger" data-a="del" data-id="${esc(s.id)}">Delete</button></td></tr>`).join(''):`<tr><td>${students.length?'No matching student found. Try another search.':empty}</td></tr>`}
function results(){$('#tResults').innerHTML=`<tr><th>ID</th><th>Name</th>${Students.SUBJECTS.map(k=>`<th>${k}</th>`).join('')}<th>Total</th><th>%</th><th>Grade</th></tr>`+students.map(s=>`<tr><td>${esc(s.id)} ${s.isDemo?'<span class="badge demo">demo</span>':''}</td><td>${esc(s.name)}</td>${Students.SUBJECTS.map(k=>`<td>${s.marks[k]}</td>`).join('')}<td>${s.total}</td><td>${s.percentage}</td><td>${s.grade}</td></tr>`).join('');
 $('#scale').textContent='Grading scale: '+Students.GRADE_SCALE.map(g=>`${g.g} ≥ ${g.min}%`).join(', ')+'. Pass mark: '+Students.PASS_PERCENT+'%.'}
function analytics(){chart('cDist',{type:'bar',data:{labels:['0-9','10-19','20-29','30-39','40-49','50-59','60-69','70-79','80-89','90-100'],datasets:[{label:'Students',data:Analytics.scoreBuckets(students),backgroundColor:'#3b82f6'}]}});
 const d=Analytics.groupAvg(students,'department'),s=Analytics.groupAvg(students,'semester');
 chart('cDept',{type:'bar',data:{labels:d.map(x=>x.k),datasets:[{label:'Average %',data:d.map(x=>x.avg),backgroundColor:'#0d9488'}]},options:{scales:{y:{min:0,max:100}}}});
 chart('cSem',{type:'line',data:{labels:s.map(x=>'Semester '+x.k),datasets:[{label:'Average %',data:s.map(x=>x.avg),borderColor:'#7c3aed',tension:.3}]},options:{scales:{y:{min:0,max:100}}}});
 $('#progress').innerHTML=Analytics.groupAvg(students,'department').map(x=>`<div class="mini"><span>${esc(x.k)} (${x.n} students)</span><b>${x.avg}%</b></div>`).join('')||empty}
function about(){$('#mapSize').textContent=idMap.size;$('#qView').textContent='Queue: ['+pending.items.join(', ')+']'}
/* Student actions */
$('#tStudents').onclick=async e=>{const b=e.target.closest('[data-a]');if(!b)return;const s=idMap.get(b.dataset.id.toLowerCase());
 if(b.dataset.a==='view'){$('#dMsg').textContent=[s.name+' ('+s.id+')'+(s.isDemo?' - fictional demo record':''),s.department+', semester '+s.semester,...Students.SUBJECTS.map(k=>k+': '+s.marks[k]),'Total '+s.total+' | '+s.percentage+'% | Grade '+s.grade,s.status].join('\n');$('#dOk').hidden=true;$('#dNo').textContent='Close';$('#dNo').onclick=()=>$('#dlg').close();$('#dlg').onclose=null;$('#dlg').showModal()}
 if(b.dataset.a==='edit'){editing=s.id;fillForm(s);go('add')}
 if(b.dataset.a==='del'&&await confirmBox(`Delete ${s.name}? This can be undone from the dashboard.`)){snapshot();clearForm();students=students.filter(x=>x!==s);persist();logAct('Deleted '+s.id);toast('Student record deleted.','success');renderAll()}};
['fDept','fSem','fGrade','sKey','sOrd'].forEach(i=>$('#'+i).onchange=renderStudents);
$('#quick').oninput=()=>{if(!$('#v-students').classList.contains('on'))go('students');else renderStudents()};
function buildForm(){$('#form').innerHTML=`<label>Student ID<input id="fId"></label><label>Name<input id="fName"></label><label>Department<select id="fDep"><option>Artificial Intelligence</option><option>Computer Science</option><option>Data Science</option><option>Information Technology</option></select></label><label>Semester<input id="fSm" type="number" min="1" max="8" value="1"></label>`+Students.SUBJECTS.map((k,i)=>`<label>${k}<input class="fm" type="number" min="0" max="100" data-k="${k}"></label>`).join('')}
function fillForm(s){$('#fId').value=s.id;$('#fId').disabled=true;$('#fName').value=s.name;$('#fDep').value=s.department;$('#fSm').value=s.semester;$$('.fm').forEach(i=>i.value=s.marks[i.dataset.k]);$('#formTitle').textContent='Edit student'}
function clearForm(){editing=null;$('#fId').disabled=false;$$('#form input').forEach(i=>i.value='');$('#fSm').value=1;$('#formTitle').textContent='Add student'}
$('#cancel').onclick=clearForm;
$('#save').onclick=()=>{const marks={};$$('.fm').forEach(i=>marks[i.dataset.k]=i.value===''?NaN:Number(i.value));
 const s={id:$('#fId').value.trim(),name:$('#fName').value.trim(),department:$('#fDep').value,semester:Number($('#fSm').value),marks};
 const err=Validation.student(s,students,editing);if(err)return toast(err,'error');
 snapshot();Students.compute(s);s.updated=Date.now();
 if(editing){const i=students.findIndex(x=>x.id===editing);s.isDemo=students[i].isDemo;students[i]=s;toast('Student information updated.','success');logAct('Updated '+s.id)}
 else{students.push(s);toast('Student added successfully!','success');logAct('Added '+s.id)}
 persist();clearForm();go('students')};
$('#undo').onclick=()=>{const p=undo.pop();if(!p)return toast('Nothing to undo yet.','warn');clearForm();students=JSON.parse(p);persist();logAct('Undo');toast('Last change undone.','info');renderAll()};
$('#reset').onclick=async()=>{if(await confirmBox('Restore the original demo records? Edits to demo records are replaced. Real records you added are kept.')){snapshot();clearForm();const real=students.filter(x=>!x.isDemo),used=new Set(real.map(x=>x.id.toLowerCase()));students=[...Students.demo().filter(x=>!used.has(x.id.toLowerCase())),...real];persist();toast('Demo data restored.','success');renderAll()}};
/* Search & Sort */
$('#sGo').onclick=()=>{const f=$('#sField').value,q=$('#sQ').value.trim(),alg=$('#sAlg').value;if(!q)return toast('Please enter a value to search.','warn');
 let data=students,r,rows;
 if(alg==='linear'){r=Search.linear(students,f,q);rows=r.trace.map((t,i)=>`<tr class="${t.hit?'ok':''}"><td>${i+1}</td><td>Record ${t.index+1}</td><td>${esc(t.value)}</td><td>${t.hit?'Match':'No match'}</td></tr>`);
  $('#sOut').innerHTML=`<p>Comparisons: <b>${r.comparisons}</b> · Matches: <b>${r.found.length}</b></p><div class="tw"><table><tr><th>#</th><th>Examined</th><th>${f}</th><th>Result</th></tr>${rows.join('')}</table></div>`;
  $('#sOut').insertAdjacentHTML('afterbegin',matches(r.found));
  toast(r.found.length?'Student found successfully.':'No matching student found. Try another search.',r.found.length?'success':'warn')}
 else{data=Sorting.run('merge',students,x=>String(x[f]).toLowerCase()).sorted;r=Search.binary(data,f,q);const same=x=>String(x[f]).toLowerCase().trim()===q.toLowerCase();let all=[];if(r.found){let i=r.index;while(i>0&&same(data[i-1]))i--;while(i<data.length&&same(data[i]))all.push(data[i++])}
  $('#sOut').innerHTML=`<p>Data was first sorted ascending by <b>${f}</b> (required). Comparisons: <b>${r.comparisons}</b> · ${r.found?'Found at position '+(r.index+1):'Not found'}</p><div class="tw"><table><tr><th>Step</th><th>Low</th><th>High</th><th>Mid</th><th>Value at mid</th></tr>${r.trace.map((t,i)=>`<tr class="${r.found&&i===r.trace.length-1?'ok':'hl'}"><td>${i+1}</td><td>${t.low+1}</td><td>${t.high+1}</td><td>${t.mid+1}</td><td>${esc(t.value)}</td></tr>`).join('')}</table></div>`;
  $('#sOut').insertAdjacentHTML('afterbegin',matches(all));toast(r.found?'Student found successfully.':'No matching student found. Try another search.',r.found?'success':'warn')}};
function matches(l){return l.length?`<p><b>${l.length} matching record(s):</b></p>`+l.map(x=>`<div class="mini"><span>${esc(x.id)} · ${esc(x.name)} · ${esc(x.department)}</span><b>${x.percentage}%</b></div>`).join(''):''}
/* DSA Lab */
let lab={arr:[],steps:[],i:0,timer:null,metrics:null};
function renderLabStatic(){if(!$('#lAlg').options.length){$('#lAlg').innerHTML=Object.entries(Sorting.names).map(([k,v])=>`<option value="${k}">${v}</option>`).join('');
 $('#tCx').innerHTML='<tr><th>Algorithm</th><th>Best</th><th>Average</th><th>Worst</th><th>Space</th></tr>'+Complexity.map(r=>'<tr>'+r.map(c=>`<td>${c}</td>`).join('')+'</tr>').join('');labRandom()}}
function drawBars(arr,step){const mx=Math.max(100,...arr);$('#bars').innerHTML=arr.map((v,k)=>{let c='';if(step){if(step.t==='done')c='done';else if(step.t==='cmp'&&(k===step.i||k===step.j))c='cmp';else if(step.t==='swap'&&(k===step.i||k===step.j))c='swap';else if(step.t==='pivot'&&k===step.j)c='piv';else if(step.t==='pivot'&&k===step.i)c='cmp';else if(step.t==='merge'&&k===step.i)c='mrg';else if(step.t==='move'&&k===step.i)c='mrg'}
 return `<div class="bar ${c}" style="height:${v/mx*100}%"><span>${v}</span></div>`}).join('')}
function labRandom(){labStop();lab.arr=Array.from({length:14},()=>Math.floor(Math.random()*100));labReset()}
function labReset(){labStop();lab.i=0;lab.steps=[];drawBars(lab.arr);$('#lMsg').textContent='Press Start or Step.';$('#lStats').textContent=''}
function labPrepare(){if(lab.steps.length)return true;if(!lab.arr.length)return toast('Please add some marks first.','warn'),false;
 const r=Sorting.run($('#lAlg').value,lab.arr,x=>x,$('#lOrd').value==='desc',true);lab.steps=r.steps;lab.metrics=r;return true}
function labStep(){if(!labPrepare())return;if(lab.i>=lab.steps.length){labStop();return}const s=lab.steps[lab.i++];drawBars(s.arr,s);$('#lMsg').textContent=s.msg;
 if(s.t==='done'){labStop();const m=lab.metrics;$('#lStats').textContent=`Comparisons: ${m.comparisons} · Swaps: ${m.swaps} · Moves: ${m.moves}`;toast('Sorting complete.','success')}}
function labStop(){clearInterval(lab.timer);lab.timer=null}
function labPlay(){labStop();lab.timer=setInterval(labStep,1100-$('#lSpeed').value*100)}
$('#lStart').onclick=()=>{labReset();if(labPrepare())labPlay()};$('#lPause').onclick=labStop;$('#lResume').onclick=()=>{if(labPrepare())labPlay()};$('#lStep').onclick=labStep;$('#lReset').onclick=labReset;$('#lRand').onclick=labRandom;
$('#lSpeed').oninput=()=>{if(lab.timer)labPlay()};$('#lAlg').onchange=$('#lOrd').onchange=labReset;
$('#lCustom').onclick=()=>{const v=$('#lIn').value.split(/[ ,]+/).filter(Boolean).map(Number);if(!v.length||v.some(x=>!Number.isFinite(x)||x<0||x>100)||v.length>40)return toast('Enter up to 40 numbers between 0 and 100.','error');lab.arr=v;labReset()};
/* Benchmark */
let worker=null,cancel=null;
function bench(sizes,seed){return new Promise((ok,fail)=>{const src=SortingFactory.toString()+`;const S=SortingFactory();onmessage=e=>{const{sizes,seed}=e.data,res=[];for(const n of sizes){let x=seed>>>0;const data=Array.from({length:n},()=>(x=(Math.imul(x,1664525)+1013904223)>>>0)%100000);for(const a in S.names){const r=S.run(a,data,v=>v);res.push({n,a,ms:r.ms,c:r.comparisons,s:r.swaps,m:r.moves});postMessage({p:res.length})}}postMessage({res})}`;
 const url=URL.createObjectURL(new Blob([src],{type:'text/javascript'}));worker=new Worker(url);const end=()=>{worker.terminate();worker=null;URL.revokeObjectURL(url)};
 worker.onmessage=e=>{if(e.data.res){end();ok(e.data.res)}else $('#bProg').textContent=`Completed ${e.data.p} of ${sizes.length*5} runs`};worker.onerror=e=>{end();fail(e)};cancel=()=>{end();ok(null)};worker.postMessage({sizes,seed})})}
$('#bStop').onclick=()=>{if(worker)cancel()};
$('#bGo').onclick=async()=>{const sizes=$$('.bs:checked').map(c=>Number(c.value));if(!sizes.length)return toast('Select at least one dataset size.','warn');
 const names=Object.keys(Sorting.names);let res;$('#bGo').disabled=true;$('#bProg').textContent='Running…';
 try{res=await bench(sizes,Number($('#bSeed').value)||42)}catch(e){toast('Benchmark could not run in this browser.','error')}
 $('#bGo').disabled=false;if(!res){$('#bProg').textContent='Benchmark stopped.';return}$('#bProg').textContent='Done.';
 $('#tBench').innerHTML='<tr><th>Algorithm</th><th>Size</th><th>Time (ms)</th><th>Comparisons</th><th>Swaps</th><th>Moves</th></tr>'+res.map(r=>`<tr><td>${Sorting.names[r.a]}</td><td>${r.n}</td><td>${r.ms.toFixed(2)}</td><td>${r.c}</td><td>${r.s}</td><td>${r.m}</td></tr>`).join('');
 const col=['#3b82f6','#7c3aed','#0d9488','#d97706','#b91c1c'];const ds=f=>names.map((a,i)=>({label:Sorting.names[a],borderColor:col[i],backgroundColor:col[i],data:sizes.map(n=>res.find(r=>r.n===n&&r.a===a)[f]),tension:.2}));
 chart('bTime',{type:'line',data:{labels:sizes,datasets:ds('ms')},options:{scales:{x:{title:{display:true,text:'Dataset size'}},y:{title:{display:true,text:'ms'}}}}});
 chart('bCmp',{type:'line',data:{labels:sizes,datasets:ds('c')},options:{scales:{x:{title:{display:true,text:'Dataset size'}},y:{title:{display:true,text:'Comparisons'}}}}});
 toast('Benchmark completed successfully.','success')};
/* About: queue + map */
$('#qAdd').onclick=()=>{const v=$('#qIn').value.trim();if(!idMap.has(v.toLowerCase()))return toast('No student has this ID.','error');if(pending.items.includes(v.toLowerCase()))return toast('Already in the queue.','warn');pending.enqueue(v.toLowerCase());$('#qIn').value='';about()};
$('#qProc').onclick=()=>{const v=pending.dequeue();const s=v&&idMap.get(v);toast(s?`Processed ${s.id}: ${s.name}, grade ${s.grade}.`:v?'That record was deleted; skipped.':'The queue is empty.',s?'success':'warn');about()};
$('#mGo').onclick=()=>{const s=idMap.get($('#mIn').value.trim().toLowerCase());$('#mOut').textContent=s?`${s.name} - ${s.percentage}% (Map lookup, O(1) average)`:'No matching student found. Try another search.'};
buildForm();$$('select,#quick,#sQ,#lIn,#qIn,#mIn').forEach(e=>{if(!e.getAttribute('aria-label'))e.setAttribute('aria-label',{fDept:'Department filter',fSem:'Semester filter',fGrade:'Grade filter',sKey:'Sort by',sOrd:'Sort order',sAlg:'Search algorithm',sField:'Search field',sQ:'Search value',lAlg:'Sorting algorithm',lOrd:'Sort order',lIn:'Custom marks',qIn:'Student ID to queue',mIn:'Map lookup ID'}[e.id]||e.id)});$('#toasts').setAttribute('aria-live','polite');persist();fillFilters();go('dashboard');
})();
