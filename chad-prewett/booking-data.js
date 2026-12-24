// SAMPLE calendar. Everything on Chad's Book page that Cal.com will own is in this one file: the two kinds of
// booking, how long each is, the time zone, and which days and times are open. None of it is Chad's real calendar yet.
// When Cal.com is hooked up, only this file changes: `events` come from Chad's Cal.com event types, and `open()` asks
// our own small server function for that month's times. The Cal.com key stays on that server, never in this page.
window.BOOKING=(()=>{
const SAMPLE={
  leadDays:7,monthsAhead:10,closed:['12-24','12-25','12-31','01-01'],
  call:{days:[1,2,3,4,5],times:['09:00','10:00','11:00','13:00','14:00','15:00','16:00']},
  talk:{days:[0,1,2,3,4,5,6],times:['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00']},
};
const two=n=>String(n).padStart(2,'0'),now=new Date(),first=new Date(now.getFullYear(),now.getMonth(),now.getDate()+SAMPLE.leadDays),last=new Date(now.getFullYear(),now.getMonth()+SAMPLE.monthsAhead+1,0);
return{
  zone:'Central time',
  events:{call:{title:'Call with Chad',minutes:30,length:'30-minute call'},talk:{title:'Have Chad speak',minutes:60,length:'60-minute talk'}},
  // one month of open times, the shape Cal.com sends them in: {'2027-01-04':['09:00','10:00'], ...}. A day that isn't in the list is closed
  open(kind,year,month){
    const list={},s=SAMPLE[kind];
    for(const d=new Date(year,month,1);d.getMonth()===month;d.setDate(d.getDate()+1)){const key=`${year}-${two(month+1)}-${two(d.getDate())}`;if(d>=first&&d<=last&&s.days.includes(d.getDay())&&!SAMPLE.closed.includes(key.slice(5)))list[key]=s.times}
    return list;
  },
};
})();
