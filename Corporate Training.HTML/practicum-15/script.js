// Practicum 15 - Custom Toggle Switch

document.documentElement.classList.add('js');
const toastEl=document.createElement('div');toastEl.className='toast';toastEl.setAttribute('role','status');document.body.appendChild(toastEl);
let toastTimer;
function toast(msg){toastEl.textContent=msg;toastEl.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.classList.remove('show'),2800);}
document.querySelectorAll('.card').forEach(card=>{
  const panel=card.querySelector('.panel');const btn=document.createElement('button');
  btn.type='button';btn.className='btn-more';btn.textContent='Show learning outcomes';
  btn.addEventListener('click',()=>{panel.classList.toggle('open');btn.textContent=panel.classList.contains('open')?'Hide learning outcomes':'Show learning outcomes';});
  card.insertBefore(btn,panel);
});
document.querySelectorAll('.enroll').forEach(link=>{
  link.addEventListener('click',()=>{link.classList.add('pulse');setTimeout(()=>link.classList.remove('pulse'),500);
    toast('Good choice. Fill in the form to confirm your seat for '+link.closest('.card').dataset.title+'.');});
});

/* P10 DOM */
const tbody=document.querySelector('#trainer-table tbody');
function updateCount(){document.getElementById('trainer-count').innerHTML='Trainers listed: <strong>'+tbody.querySelectorAll('tr').length+'</strong>';}
function addRemove(tr){const td=document.createElement('td');const b=document.createElement('button');b.type='button';b.className='sm';b.textContent='Remove';
  b.setAttribute('aria-label','Remove '+tr.firstElementChild.textContent);
  b.addEventListener('click',()=>{tr.classList.add('row-out');setTimeout(()=>{tr.remove();updateCount();toast('Trainer removed');},300);});td.appendChild(b);tr.appendChild(td);}
const th=document.createElement('th');th.textContent='Action';document.querySelector('#trainer-table thead tr').appendChild(th);
tbody.querySelectorAll('tr').forEach(addRemove);updateCount();
document.getElementById('trainer-form').addEventListener('submit',e=>{e.preventDefault();
  const vals=['tn','ts','ty'].map(id=>document.getElementById(id).value.trim());
  const tr=document.createElement('tr');tr.className='row-new';
  [vals[0],vals[1],vals[2]+' years','Guest session'].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);});
  addRemove(tr);tbody.appendChild(tr);updateCount();e.target.reset();toast(vals[0]+' added to the trainer list');});

/* P11 Validation */
const rf=document.getElementById('reg-form'),pw=document.getElementById('password'),cf=document.getElementById('confirm'),
  sd=document.getElementById('start'),msg=document.getElementById('form-msg'),boxes=rf.querySelectorAll('input[name=course]');
sd.min=new Date().toISOString().split('T')[0];
function checkPw(){pw.setCustomValidity(/[A-Z]/.test(pw.value)&&/[0-9]/.test(pw.value)?'':'Use at least one capital letter and one number.');
  cf.setCustomValidity(cf.value===pw.value?'':'Passwords do not match.');}
function checkCourses(){const any=[...boxes].some(b=>b.checked);boxes[0].setCustomValidity(any?'':'Choose at least one course.');}
pw.addEventListener('input',checkPw);cf.addEventListener('input',checkPw);boxes.forEach(b=>b.addEventListener('change',checkCourses));
checkCourses();
rf.addEventListener('submit',e=>{e.preventDefault();checkPw();checkCourses();
  if(!rf.checkValidity()){rf.reportValidity();msg.className='err';msg.textContent='Some fields need attention. Fix the highlighted fields and try again.';return;}
  msg.className='ok';msg.textContent='Thanks '+rf.fullname.value+'. Your request for '+rf.seats.value+' seat(s) is received.';toast('Registration submitted');rf.reset();checkCourses();});
rf.addEventListener('reset',()=>{msg.textContent='';setTimeout(checkCourses,0);});

/* P12 Fetch API */
const apiBtn=document.getElementById('load-trainers'),apiStatus=document.getElementById('api-status'),apiTable=document.getElementById('api-table');
async function loadDirectory(){
  apiStatus.textContent='Loading trainers...';apiBtn.disabled=true;
  try{
    const res=await fetch('https://jsonplaceholder.typicode.com/users');
    if(!res.ok)throw new Error('server replied '+res.status);
    const data=await res.json();const body=apiTable.querySelector('tbody');body.textContent='';
    data.slice(0,6).forEach(u=>{const tr=document.createElement('tr');
      [u.name,u.company.name,u.address.city,u.email].forEach(v=>{const td=document.createElement('td');td.textContent=v;tr.appendChild(td);});body.appendChild(tr);});
    apiTable.hidden=false;apiStatus.textContent='Loaded '+Math.min(6,data.length)+' guest trainers.';
  }catch(err){apiStatus.textContent="Couldn't load the directory ("+err.message+"). Check your internet connection and try again.";}
  finally{apiBtn.disabled=false;}
}
apiBtn.addEventListener('click',loadDirectory);

/* P13 Task manager (CRUD + localStorage) */
const KEY='bp-plan',tForm=document.getElementById('task-form'),tList=document.getElementById('task-list'),tEmpty=document.getElementById('task-empty'),
  tFilter=document.getElementById('t-filter'),tCancel=document.getElementById('t-cancel'),tSubmit=document.getElementById('t-submit');
let tasks=[],editId=null;
try{tasks=JSON.parse(localStorage.getItem(KEY))||[];}catch(e){tasks=[];}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks));}catch(e){}}
function resetForm(){editId=null;tForm.reset();tSubmit.textContent='Add task';tCancel.hidden=true;}
function renderTasks(){
  tList.textContent='';const f=tFilter.value;
  const shown=tasks.filter(t=>f==='all'||(f==='done')===t.done);
  shown.forEach(t=>{
    const li=document.createElement('li');li.className='p-'+t.prio+(t.done?' done':'');
    const cb=document.createElement('input');cb.type='checkbox';cb.checked=t.done;cb.setAttribute('aria-label','Mark done: '+t.title);
    cb.addEventListener('change',()=>{t.done=cb.checked;save();renderTasks();});
    const txt=document.createElement('div');txt.className='t-text';
    const ti=document.createElement('strong');ti.className='t-title';ti.textContent=t.title;txt.appendChild(ti);
    const sm=document.createElement('small');sm.textContent=t.prio+' priority'+(t.notes?' - '+t.notes:'');txt.appendChild(sm);
    const ed=document.createElement('button');ed.type='button';ed.className='sm ghost';ed.textContent='Edit';
    ed.addEventListener('click',()=>{const item=tasks.find(x=>x.id===t.id);editId=item.id;
      document.getElementById('t-title').value=item.title;document.getElementById('t-notes').value=item.notes;document.getElementById('t-prio').value=item.prio;
      tSubmit.textContent='Save changes';tCancel.hidden=false;document.getElementById('t-title').focus();});
    const del=document.createElement('button');del.type='button';del.className='sm';del.textContent='Delete';
    del.addEventListener('click',()=>{tasks=tasks.filter(x=>x.id!==t.id);save();renderTasks();toast('Task deleted');});
    li.append(cb,txt,ed,del);tList.appendChild(li);});
  tEmpty.hidden=shown.length>0;tEmpty.textContent=tasks.length?'No tasks in this view.':'No tasks yet. Add your first task above.';
}
tForm.addEventListener('submit',e=>{e.preventDefault();
  const title=document.getElementById('t-title').value.trim(),notes=document.getElementById('t-notes').value.trim(),prio=document.getElementById('t-prio').value;
  if(editId){const item=tasks.find(x=>x.id===editId);Object.assign(item,{title,notes,prio});toast('Task updated');}
  else{tasks.push({id:Date.now(),title,notes,prio,done:false});toast('Task added');}
  save();resetForm();renderTasks();});
tCancel.addEventListener('click',resetForm);tFilter.addEventListener('change',renderTasks);renderTasks();

/* P14 Course finder */
const courseCards=document.querySelectorAll('#courses .card'),qBox=document.getElementById('course-search'),catBox=document.getElementById('course-cat'),
  resCount=document.getElementById('result-count'),noMatch=document.getElementById('no-match');
function applyFilter(){
  const q=qBox.value.trim().toLowerCase(),cat=catBox.value;
  courseCards.forEach(c=>{const ok=(cat==='all'||c.dataset.category===cat)&&c.textContent.toLowerCase().includes(q);c.hidden=!ok;});
  const n=[...courseCards].filter(c=>!c.hidden).length;
  resCount.textContent=n+' of '+courseCards.length+' courses shown';noMatch.hidden=n>0;
}
qBox.addEventListener('input',applyFilter);catBox.addEventListener('change',applyFilter);
qBox.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();const first=[...courseCards].find(c=>!c.hidden);if(first)first.scrollIntoView({behavior:'smooth',block:'center'});}});
applyFilter();
document.querySelectorAll('#faq details').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)document.querySelectorAll('#faq details').forEach(o=>{if(o!==d)o.open=false;});}));

/* P15 Toggle switches */
function store(k,v){try{localStorage.setItem(k,v);}catch(e){}}
function read(k){try{return localStorage.getItem(k)==='true';}catch(e){return false;}}
const sDark=document.getElementById('sw-dark'),sRem=document.getElementById('sw-remind'),sCom=document.getElementById('sw-compact'),sStat=document.getElementById('setting-status');
function setState(id,on){document.getElementById(id).textContent=on?'On':'Off';}
function applyDark(on){document.body.classList.toggle('dark',on);setState('dark-state',on);}
function applyRem(on){setState('remind-state',on);sStat.textContent=on?'Reminders are on. You will get an email the day before each session.':'Reminders are off. You will not receive session emails.';}
function applyCom(on){document.body.classList.toggle('compact',on);setState('compact-state',on);}
sDark.checked=read('bp-dark');sRem.checked=read('bp-remind');sCom.checked=read('bp-compact');
applyDark(sDark.checked);applyRem(sRem.checked);applyCom(sCom.checked);
sDark.addEventListener('change',()=>{store('bp-dark',sDark.checked);applyDark(sDark.checked);});
sRem.addEventListener('change',()=>{store('bp-remind',sRem.checked);applyRem(sRem.checked);toast(sRem.checked?'Reminders turned on':'Reminders turned off');});
sCom.addEventListener('change',()=>{store('bp-compact',sCom.checked);applyCom(sCom.checked);});
