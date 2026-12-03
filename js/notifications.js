function addNote(text,type='info',key){if(key&&S.notifications.some(n=>n.key===key))return;
 S.notifications.unshift({id:uid(),text,type,key,read:false,at:Date.now()});save('notifications');
 try{if('Notification' in window&&Notification.permission==='granted')new Notification('Planner',{body:text})}catch(e){}}
function askPermission(){if(!('Notification' in window))return toast('Browser notifications not supported','err');
 Notification.requestPermission().then(r=>toast(r==='granted'?'Browser notifications enabled':'Permission denied — in-app alerts still work',r==='granted'?'ok':'err')).catch(()=>toast('Could not request permission','err'))}
function checkReminders(){const now=new Date(),td=iso(now),m=now.getHours()*60+now.getMinutes(),mins=t=>{const[h,mi]=t.split(':');return+h*60+ +mi};
 eventsOn(td).forEach(e=>{if(!e.startTime)return;const s=mins(e.startTime);if(m>=s-(+e.reminder||0)&&m<=s)addNote(`${e.title} starts at ${e.startTime}`,'event',`e${e.id}${td}`)});
 S.tasks.forEach(t=>{if(t.dueDate===td&&t.dueTime&&!['Completed','Cancelled'].includes(t.status)){const s=mins(t.dueTime);if(m>=s-15&&m<=s+60)addNote(`Task due: ${t.title}`,'task',`t${t.id}${td}`)}
  if(overdue(t))addNote(`Overdue: ${t.title}`,'overdue',`o${t.id}`)});updateBadge()}
function updateBadge(){const n=S.notifications.filter(x=>!x.read).length,b=document.getElementById('badge');if(b){b.textContent=n;b.classList.toggle('hidden',!n)}}
function openNotes(){const l=S.notifications.map(n=>`<div class="flex justify-between gap-2 py-2 border-b border-slate-200 dark:border-slate-700 ${n.read?'opacity-60':''}"><div><span class="chip">${esc(n.type)}</span> ${esc(n.text)}<div class="text-xs text-slate-500">${new Date(n.at).toLocaleString()}</div></div><span class="whitespace-nowrap"><button type="button" class="btn" data-act="nread" data-id="${n.id}" aria-label="Mark read"><i class="fa-solid fa-check"></i></button> <button type="button" class="btn" data-act="ndel" data-id="${n.id}" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></span></div>`).join('')||empty('bell','No notifications','Reminders and updates will show up here.');
 modal('Notifications',`<div class="flex gap-2"><button type="button" class="btn" data-act="nall">Mark all read</button><button type="button" class="btn" data-act="nperm">Enable browser alerts</button></div>${l}`,null)}
Object.assign(ACT,{notes:openNotes,nperm:askPermission,nall:()=>{S.notifications.forEach(n=>n.read=true);save('notifications');openNotes();updateBadge()},
 nread:id=>{S.notifications.find(n=>n.id===id).read=true;save('notifications');openNotes();updateBadge()},
 ndel:id=>{S.notifications=S.notifications.filter(n=>n.id!==id);save('notifications');openNotes();updateBadge()}});
