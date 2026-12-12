globalThis.Validation=(()=>{
function student(s,all,editingId){
 if(!/^[A-Za-z0-9-]{3,15}$/.test(s.id||''))return'Please enter a valid student ID (3-15 letters, digits or dashes).';
 if(!editingId&&all.some(x=>x.id.toLowerCase()===s.id.toLowerCase()))return'This student ID already exists. Please use a different one.';
 if(!s.name||s.name.trim().length<2)return'Please enter the student\'s full name.';
 if(!s.department)return'Please choose a department.';
 if(!(s.semester>=1&&s.semester<=8))return'Semester must be between 1 and 8.';
 for(const [k,v] of Object.entries(s.marks))if(!Number.isFinite(v)||v<0||v>100)return`Marks for ${k} must be a number from 0 to 100.`;
 return null}
return{student};
})();
