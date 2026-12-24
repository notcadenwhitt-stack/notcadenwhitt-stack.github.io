// Chad's Book page: the Cal.com steps Preston's page has. Pick a call or a talk, a day, a time, fill in your details, then a
// "Request sent" screen. What's open comes from booking-data.js. NOT hooked up to Cal.com, and TEST means nothing is sent.
// The send path below is the old one: a request to the WhittWorks portal, which has to accept site "chad-prewett" first.
(()=>{
const LEADS_URL='https://firestore.googleapis.com/v1/projects/whittworks-portal/databases/(default)/documents/clientLeads?key=AIzaSyBRZUxL9pvMQ8qLc3UfjXJQnZrTPrIMZtQ';
const SITE='chad-prewett',TEST=true,CAL=window.BOOKING;
const root=document.querySelector('[data-booking]');if(!root)return;
const $=q=>root.querySelector(q),$$=q=>[...root.querySelectorAll(q)],form=$('[data-form]'),write=document.querySelector('[data-write]'),status=$('[data-status]'),send=form.querySelector('[type=submit]'),page=root.closest('.bkp')||root;
const small=matchMedia('(max-width:63.99rem)'),touch=matchMedia('(pointer:coarse)');
const kind=()=>page.querySelector('[name=bk-kind]:checked').value,event=()=>CAL.events[kind()];
const two=n=>String(n).padStart(2,'0'),iso=d=>`${d.getFullYear()}-${two(d.getMonth()+1)}-${two(d.getDate())}`,date=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const long=s=>date(s).toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'}).replace(/ (\d+)$/,'\u00a0$1');
let hours='12';
const clock=(t,h=hours)=>{if(h==='24')return t;const[a,b]=t.split(':').map(Number);return`${a%12||12}:${two(b)}${a<12?'am':'pm'}`};
const later=(t,min)=>{const[a,b]=t.split(':').map(Number),n=a*60+b+min;return`${two(Math.floor(n/60)%24)}:${two(n%60)}`};
const days=(m,n=0)=>CAL.open(kind(),new Date(m.getFullYear(),m.getMonth()+n,1).getFullYear(),new Date(m.getFullYear(),m.getMonth()+n,1).getMonth());

let step='day',month=new Date(),day='',time='',busy=false,since=0;
month=new Date(month.getFullYear(),month.getMonth(),1);
while(!Object.keys(days(month)).length)month=new Date(month.getFullYear(),month.getMonth()+1,1);

const cell=(tag,text)=>Object.assign(document.createElement(tag),{textContent:text});
function drawMonth(){
  const open=days(month),keys=Object.keys(open);
  // a computer shows the times beside the month, so it always has a day picked. A phone waits for the tap
  if(!open[day])day=small.matches?'':keys.find(k=>k>day)||keys[0];
  $('[data-month]').textContent=month.toLocaleDateString('en-US',{month:'long',year:'numeric'});
  $('[data-prev]').disabled=!Object.keys(days(month,-1)).length;$('[data-next]').disabled=!Object.keys(days(month,1)).length;
  const cells=[];for(let i=0;i<month.getDay();i++)cells.push(cell('span',''));
  const n=new Date(month.getFullYear(),month.getMonth()+1,0).getDate();
  for(let i=1;i<=n;i++){const key=iso(new Date(month.getFullYear(),month.getMonth(),i)),e=cell(open[key]?'button':'span',i);
    if(open[key]){e.type='button';e.setAttribute('aria-label',long(key));e.setAttribute('aria-pressed',key===day);e.onclick=()=>{day=key;$$('[data-days] button').forEach(b=>b.setAttribute('aria-pressed',b===e));drawTimes();if(small.matches)go('time')}}
    cells.push(e)}
  $('[data-days]').replaceChildren(...cells);drawTimes();
}
function drawTimes(){
  if(!day)return;
  $('[data-day]').textContent=date(day).toLocaleDateString('en-US',{weekday:small.matches?'long':'short',month:'short',day:'numeric'});
  $('[data-slots]').replaceChildren(...(days(date(day))[day]||[]).map(t=>{const b=cell('button',clock(t));b.type='button';b.setAttribute('aria-pressed',t===time);b.onclick=()=>{if(small.matches&&Date.now()-since<350)return;time=t;go('form')};return b}));  // a double tap on a day can't also pick a time
}
// the one place that decides what shows. step: day, time (phones only), form, message, done
let wrote=false;  // what went out last was a message, so its "sent" screen says nothing about a call
function show(s){
  step=s;since=Date.now();
  if(s==='time'&&!small.matches)step=s='day';
  if((s==='time'&&!day)||(s==='form'&&!time))step=s='day';
  const pick=s==='day'||s==='time',msg=s==='message',done=s==='done';
  page.dataset.at=s;root.dataset.step=pick?'pick':done?'done':'form';
  $$('[data-pick]').forEach(p=>p.hidden=!pick);form.hidden=pick||done;$('[data-done]').hidden=!done;page.querySelector('[data-kind]').hidden=write.hidden=s!=='day';
  const back=$('[data-back]');back.hidden=s==='day'||done;back.lastElementChild.textContent=s==='time'?'Change day':msg?'Pick a time':'Change time';
  const noDate=msg||(done&&wrote);$('[data-title]').textContent=noDate?(done?'Your message':'Send a message'):event().title;$('[data-length]').textContent=event().length;$('[data-zone]').textContent=CAL.zone;$('[data-facts]').hidden=noDate;$('[data-note]').hidden=$('[data-until]').hidden=msg;$('[data-msg]').hidden=!msg;note.required=msg;
  const when=$('[data-when]');when.hidden=pick||noDate;if(time)when.textContent=`${long(day)} at\u00a0${clock(time)}`;
  $$('[data-talk]').forEach(f=>f.hidden=msg||kind()!=='talk');
  if(pick)drawMonth();
  if(s==='form'||msg){say('');fields.forEach(f=>mark(f,''));send.textContent=msg?'Send message':'Send request';form.setAttribute('aria-label',msg?'Send a message':`${event().title}, ${when.textContent}`)}
}
// every step is a step back in the browser too, so swiping back goes back one step and not off the page
function go(s,how='pushState'){
  show(s);history.scrollRestoration='manual';history[how]({bk:step},'');scrollTo({top:0,behavior:'instant'});
  if(step==='time')$('[data-day]').focus({preventScroll:true});
  else if(step==='done')$('[data-done-title]').focus({preventScroll:true});
  else if(step==='form'||step==='message'){if(touch.matches){form.tabIndex=-1;form.focus({preventScroll:true})}else form.elements['first-name'].focus({preventScroll:true})}  // on a phone the keyboard stays down until they tap a box
}
addEventListener('popstate',e=>{show(e.state?.bk||'day');scrollTo({top:0,behavior:'instant'})});
if(history.state?.bk)history.replaceState(null,'');
small.addEventListener('change',()=>{if(step==='day'||step==='time')show(small.matches&&step==='time'?'time':'day')});

function say(t,s=''){status.textContent=t;status.dataset.state=s}
const need={'first-name':'We need a first name.','last-name':'We need a last name.',email:'We need an email so we can write back.',organization:'We need the name of your group.',audience:'Pick who it’s for.',message:'Write your message.'};
const note=form.elements.message,fields=[...form.querySelectorAll('[required]'),note];
const wrong=f=>{if(f.closest('[hidden]'))return'';const x=f.value.trim();if(!x)return f===note&&step!=='message'?'':need[f.name];if(f.type==='email'&&!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(x))return x.includes('@')?'Missing the part after the @.':'Missing an @.';return''};
const mark=(f,t)=>{document.getElementById(f.id+'-e').textContent=t;t?f.setAttribute('aria-invalid','true'):f.removeAttribute('aria-invalid')};
fields.forEach(f=>{['input','change'].forEach(e=>f.addEventListener(e,()=>f.hasAttribute('aria-invalid')&&mark(f,wrong(f))));f.addEventListener('blur',()=>f.value&&mark(f,wrong(f)))});
const val=k=>String(new FormData(form).get(k)??'').trim();
function lead(){
  const msg=step==='message',talk=!msg&&kind()==='talk',note=[!msg&&`Requested time: ${clock(time,'12')} Central`,val('message')].filter(Boolean).join('\n\n');
  const o={site:SITE,name:`${val('first-name')} ${val('last-name')}`.trim().slice(0,120),email:val('email').slice(0,200),phone:val('phone').slice(0,40),organization:val('organization').slice(0,160),audience:talk&&val('audience').slice(0,60),program:(msg?'Message':talk?`Talk: ${val('bk-talk')}`:'Call first').slice(0,60),eventDate:!msg&&day,location:talk&&val('location').slice(0,120),note:note.slice(0,2000),page:location.pathname.slice(0,120)};
  const f={};for(const[k,x]of Object.entries(o))if(x)f[k]={stringValue:x};return{fields:f};
}
function sent(){
  const msg=wrote=step==='message',e=event(),rows=msg?[]:[['What',kind()==='talk'&&val('bk-talk')!=='Not sure yet'?`${e.length}: ${val('bk-talk')}`:`${e.length} with Chad`],['When',`${long(day)}\n${clock(time)} to ${clock(later(time,e.minutes))}, ${CAL.zone}`],['Who',`${val('first-name')} ${val('last-name')}, ${val('organization')}`]];
  $('[data-done-title]').textContent=msg?'Message sent':'Request sent';$('[data-done-say]').textContent=msg?`We’ll email you back at ${val('email')}.`:`We’ll email ${val('email')} to lock it in.`;
  $('[data-done-rows]').replaceChildren(...rows.map(([a,b])=>{const d=document.createElement('div');d.append(cell('dt',a),cell('dd',b));return d}));
  $('[data-done-rows]').hidden=$('[data-change]').hidden=msg;$('[data-new]').hidden=true;$('[data-test]').hidden=!TEST;go('done','replaceState');
}
form.addEventListener('submit',async e=>{
  e.preventDefault();if(busy)return;say('');let bad=null;for(const f of fields){const t=wrong(f);mark(f,t);if(t&&!bad)bad=f}if(bad){bad.focus();return}
  if(TEST){sent();return}
  const was=send.textContent;busy=true;send.setAttribute('aria-disabled','true');send.textContent='Sending';
  try{if(!val('bot-field')){const r=await fetch(LEADS_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(lead()),signal:AbortSignal.timeout(30000)});if(!r.ok)throw new Error('HTTP '+r.status)}sent()}
  catch{say('That didn’t send. Your answers are still here. Try again in a minute.','bad')}
  finally{busy=false;send.removeAttribute('aria-disabled');send.textContent=was}
});
// on a phone the return key moves to the next box instead of sending half a form
form.addEventListener('keydown',e=>{if(e.key!=='Enter'||!small.matches||e.target.tagName!=='INPUT')return;const l=[...form.querySelectorAll('input,select,textarea')].filter(x=>x.name!=='bot-field'&&!x.closest('[hidden]')),n=l[l.indexOf(e.target)+1];if(n){e.preventDefault();n.focus()}});
page.querySelectorAll('[name=bk-kind]').forEach(r=>r.onchange=()=>{time='';show('day')});
$('[data-prev]').onclick=()=>turn(-1);$('[data-next]').onclick=()=>turn(1);
function turn(n){month=new Date(month.getFullYear(),month.getMonth()+n,1);day='';drawMonth()}
$$('[data-clock]').forEach(b=>b.onclick=()=>{hours=b.dataset.clock;$$('[data-clock]').forEach(x=>x.setAttribute('aria-pressed',x===b));drawTimes()});
$('[data-back]').onclick=()=>history.state?.bk?history.back():show('day');
document.querySelector('[data-write-btn]').onclick=()=>go('message');
// Cal.com gives every booking its own reschedule and cancel links. Here they only change this screen
$$('[data-again]').forEach(b=>b.onclick=()=>{time='';go('day')});
$('[data-cancel]').onclick=()=>{$('[data-done-title]').textContent='Request canceled';$('[data-done-say]').textContent='Nothing’s on Chad’s calendar.';$('[data-change]').hidden=true;$('[data-new]').hidden=false;$('[data-done-title]').focus({preventScroll:true})};
send.disabled=false;show('day');
})();
