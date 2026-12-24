// Chad's booking card. Same system as Alpha EDU's: pick a day and time, send the request to the
// WhittWorks portal (Firestore clientLeads, create only), and the portal emails the alert.
// The portal has to accept site "chad-prewett" before a real request can go through.
(()=>{
const LEADS_URL='https://firestore.googleapis.com/v1/projects/whittworks-portal/databases/(default)/documents/clientLeads?key=AIzaSyBRZUxL9pvMQ8qLc3UfjXJQnZrTPrIMZtQ';
const SITE='chad-prewett',TEST=true;
// SAMPLE days and times until Chad gives his real ones. Every pick is a request, confirmed by email.
const CAL={leadDays:7,monthsAhead:10,weekdays:{call:[1,2,3,4,5],talk:[0,1,2,3,4,5,6]},closed:['12-24','12-25','12-31','01-01'],call:['09:00','10:00','11:00','13:00','14:00','15:00','16:00'],talk:['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00']};
const root=document.querySelector('[data-booking]');if(!root)return;
const $=q=>root.querySelector(q),$$=q=>[...root.querySelectorAll(q)],form=$('[data-form]'),write=document.querySelector('[data-write]'),status=$('[data-status]'),send=form.querySelector('[type=submit]');
const today=new Date();today.setHours(0,0,0,0);
const first=new Date(today);first.setDate(first.getDate()+CAL.leadDays);
const last=new Date(today.getFullYear(),today.getMonth()+CAL.monthsAhead,1);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const isCall=()=>$('[name=bk-kind]:checked').value==='call';
const open=d=>d>=first&&CAL.weekdays[isCall()?'call':'talk'].includes(d.getDay())&&!CAL.closed.includes(iso(d).slice(5));
const long=d=>d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'});
const clock=t=>{const[h,m]=t.split(':').map(Number);return`${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};
let day=new Date(first);while(!open(day))day.setDate(day.getDate()+1);
let month=new Date(day.getFullYear(),day.getMonth(),1),time='',busy=false;
const inMonth=m=>{const l=[];for(const d=new Date(m);d.getMonth()===m.getMonth();d.setDate(d.getDate()+1))if(open(d))l.push(new Date(d));return l};
const turn=n=>{const m=new Date(month.getFullYear(),month.getMonth()+n,1),l=inMonth(m);if(!l.length)return;month=m;day=l[0];chosen=false;drawMonth();drawTimes()};
const program=()=>isCall()?'Call first':`Talk: ${$('[name=bk-talk]').value||'Not sure yet'}`;

function about(){
  $('[data-title]').textContent=isCall()?'A 30-minute call':'Have Chad speak';
  $('[data-detail]').textContent=isCall()?'30 minutes. Central time.':'Pick the day and start time you want. Central time.';
  $('[data-talks]').hidden=isCall();$('[data-detail]').hidden=!isCall()&&!time;
}
function drawMonth(){
  $('[data-month]').textContent=month.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  $('[data-prev]').disabled=!inMonth(new Date(month.getFullYear(),month.getMonth()-1,1)).length;$('[data-next]').disabled=month>=last;
  const cells=[];for(let i=0;i<month.getDay();i++)cells.push(document.createElement('span'));
  const n=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  for(let i=1;i<=n;i++){const d=new Date(month.getFullYear(),month.getMonth(),i),ok=open(d),e=document.createElement(ok?'button':'span');e.textContent=i;
    if(ok){e.type='button';e.setAttribute('aria-label',long(d));e.setAttribute('aria-pressed',+d===+day&&(chosen||!small.matches));e.onclick=()=>{day=d;$$('[data-days] button').forEach(b=>b.setAttribute('aria-pressed',b===e));drawTimes();toTimes()}}cells.push(e)}
  $('[data-days]').replaceChildren(...cells);
}
function drawTimes(){
  $('[data-day]').textContent=small.matches?long(day):day.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'});$('[data-zone]').textContent=isCall()?'30 minutes. Central time.':'Pick a start time. Central time.';
  $('[data-slots]').replaceChildren(...CAL[isCall()?'call':'talk'].map(t=>{const b=document.createElement('button');b.type='button';b.textContent=clock(t);b.onclick=()=>{if(small.matches&&Date.now()-since<350)return;showForm(t)};return b}));
}
const small=matchMedia('(max-width:59.99rem)'),page=root.closest('.bkp')||root;
let chosen=false;
// which step a phone shows: day, time or form
let since=0;
function at(s,push){page.dataset.at=s;since=Date.now();if(push&&small.matches){history.scrollRestoration='manual';history.pushState({bk:s},'')}}
function toTimes(){chosen=true;if(!small.matches)return;at('time',true);scrollTo({top:0});$('[data-day]').focus({preventScroll:true})}
if(history.state?.bk)history.replaceState(null,'');
addEventListener('popstate',e=>{if(!small.matches)return;const s=e.state?.bk;if(s==='form')showForm(lastTime,true);else{showPicker();if(s==='time'){chosen=true;drawMonth();at('time')}scrollTo({top:0})}});
let lastTime='';
function say(t,s=''){status.textContent=t;status.dataset.state=s}
function showForm(t='',back){
  time=lastTime=t;at('form',!back);
  // on a phone the talk is one of the form's questions, so the calendar stays up top
  const tk=$('[data-talks]'),inForm=small.matches&&!!t&&!isCall();if(small.matches){$('.bk-fields').prepend(tk);tk.hidden=!inForm;tk.classList.add('wide');tk.firstElementChild.classList.remove('sr');$('#bk-talk').options[0].text='Choose one'}
  root.dataset.step='form';$$('[data-pick]').forEach(p=>p.hidden=true);fields.forEach(f=>mark(f,''));$('[data-choices]').hidden=true;form.hidden=false;write.hidden=true;say('');
  const bb=$('[data-back]');bb.hidden=false;bb.textContent=t?'Change the time':'Pick a time instead';
  $('[data-detail]').hidden=false;$('[data-when]').hidden=!t;const talk=!!t&&!isCall();$('[data-plain]').hidden=!!t;$('[data-talk]').hidden=!talk;$('[data-loc]').hidden=!!t&&!talk;
  if(t){$('[data-when]').textContent=`${long(day)}\n${clock(t)}`;$('[data-detail]').textContent=isCall()?'Central time.':[$('[name=bk-talk]').value,'Central time'].filter(Boolean).join('. ')+'.';form.elements['event-date'].value=iso(day)}
  else{$('[data-title]').textContent='Send a message';$('[data-detail]').textContent='Tell us about your group and we’ll email you back.'}
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches;if(small.matches)scrollTo({top:0});else (document.querySelector('.bkp-h')||root).scrollIntoView({block:'start',behavior:still?'auto':'smooth'});form.setAttribute('aria-label',[$('[data-title]').textContent,t&&$('[data-when]').textContent].filter(Boolean).join(', '));if(matchMedia('(pointer:coarse)').matches){form.tabIndex=-1;form.focus({preventScroll:true})}else form.elements['first-name'].focus({preventScroll:true});
}
function showPicker(focus){
  at('day');const tk=$('[data-talks]');if(tk.closest('form')){$('[data-choices]').append(tk);tk.classList.remove('wide');tk.firstElementChild.classList.add('sr');$('#bk-talk').options[0].text='Which talk?'}
  if(time)form.elements['event-date'].value='';time='';root.dataset.step='pick';$$('[data-pick]').forEach(p=>p.hidden=false);$('[data-choices]').hidden=false;form.hidden=true;write.hidden=false;$('[data-back]').hidden=true;$('[data-when]').hidden=true;
  about();drawMonth();drawTimes();if(focus)$('[data-slots] button').focus({preventScroll:true});
}
const need={'first-name':'We need a first name.','last-name':'We need a last name.',email:'We need an email so we can write back.',organization:'We need the name of your team, company, school or church.',audience:'Pick who it’s for.'};
const fields=[...form.querySelectorAll('[required]')];
const wrong=f=>{if(f.closest('[hidden]'))return'';const x=f.value.trim();if(!x)return need[f.name];if(f.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(x))return x.includes('@')?'That email is missing the part after the @.':'That email is missing an @.';return''};
const mark=(f,t)=>{document.getElementById(f.id+'-e').textContent=t;t?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid')};
fields.forEach(f=>{['input','change'].forEach(e=>f.addEventListener(e,()=>f.hasAttribute('aria-invalid')&&mark(f,wrong(f))));f.addEventListener('blur',()=>f.value&&mark(f,wrong(f)))});
function lead(d){
  const g=k=>String(d.get(k)??'').trim(),note=[time&&`Requested time: ${clock(time)} Central`,g('message')].filter(Boolean).join('\n\n');
  const o={site:SITE,name:`${g('first-name')} ${g('last-name')}`.trim().slice(0,120),email:g('email').slice(0,200),phone:g('phone').slice(0,40),organization:g('organization').slice(0,160),audience:g('audience').slice(0,60),program:(time?program():'Message').slice(0,60),eventDate:g('event-date').slice(0,20),audienceSize:g('audience-size').slice(0,40),location:g('location').slice(0,120),note:note.slice(0,2000),page:location.pathname.slice(0,120)};
  const f={};for(const[k,x]of Object.entries(o))if(x)f[k]={stringValue:x};return{fields:f};
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;say('');let bad=null;for(const f of fields){const t=wrong(f);mark(f,t);if(t&&!bad)bad=f}if(bad){bad.focus();return}
  busy=true;send.setAttribute('aria-disabled','true');send.textContent='Sending';const d=new FormData(form);
  try{
    if(TEST){say('This is a test copy of the site, so nothing was sent.','ok');return}
    if(!d.get('bot-field')){const r=await fetch(LEADS_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lead(d)),signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error('HTTP '+r.status)}
    form.reset();say('Got it. We’ll email you back about your date.','ok');
  }catch{say('That didn’t send. Your answers are still here. Try again in a minute.','bad')}
  finally{busy=false;send.removeAttribute('aria-disabled');send.textContent='Send request'}
});
$$('[name=bk-kind]').forEach(r=>r.onchange=()=>{about();if(!open(day)){const l=inMonth(month);day=l.find(d=>d>day)||l[l.length-1]||day}drawMonth();drawTimes()});
$('[data-prev]').onclick=()=>turn(-1);
$('[data-next]').onclick=()=>turn(1);
$('[data-back]').onclick=()=>small.matches&&history.state?.bk?history.back():showPicker(true);$('[data-day-back]').onclick=()=>history.state?.bk?history.back():showPicker();
// the keyboard's return key moves to the next box instead of sending half a form
form.addEventListener('keydown',e=>{if(e.key!=='Enter'||!small.matches||e.target.tagName!=='INPUT')return;const l=[...form.querySelectorAll('input,select,textarea')].filter(x=>x.name!=='bot-field'&&!x.closest('[hidden]')),n=l[l.indexOf(e.target)+1];if(n){e.preventDefault();n.focus()}});
document.querySelector('[data-write-btn]').onclick=()=>showForm();
send.disabled=false;showPicker();
})();
