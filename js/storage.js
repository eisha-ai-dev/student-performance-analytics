globalThis.Storage2=(()=>{
const KEY='spas.students.v2';
return{raw(){try{return localStorage.getItem(KEY)}catch(e){return null}},backup(){try{localStorage.setItem(KEY+'.backup',this.raw())}catch(e){}},load(){try{const d=JSON.parse(localStorage.getItem(KEY));if(!Array.isArray(d))throw 0;
  const ids=new Set(),ok=d.filter(s=>{if(!s||!s.marks||typeof s.id!=='string'||ids.has(s.id.toLowerCase())||Validation.student(s,[],null)||Object.keys(s.marks).join()!==Students.SUBJECTS.join())return false;ids.add(s.id.toLowerCase());return true});
  if(ok.length<d.length)this.backup();return ok}catch(e){if(this.raw())this.backup();return null}},
 save(list){try{localStorage.setItem(KEY,JSON.stringify(list));return true}catch(e){return false}},
 clear(){try{localStorage.removeItem(KEY)}catch(e){}}};
})();
