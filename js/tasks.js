const PRI=['Urgent','High','Medium','Low','None'],ST=['Backlog','To Do','In Progress','Waiting','Completed','Cancelled'];
const PC={Urgent:'#dc2626',High:'#ea580c',Medium:'#2563eb',Low:'#64748b',None:'#94a3b8'};
const overdue=t=>t.dueDate&&t.dueDate<iso(new Date())&&!['Completed','Cancelled'].includes(t.status);
const tv={status:'All',sort:'due',view:'list',priority:'All',project:'All'};
const projName=id=>S.projects.find(p=>p.id===id)?.name||'—';
function openTask(t={}){
 modal(t.id?'Edit task':'New task',f('Title','title',t.title,'text','required')+ta('Description','description',t.description)+
 `<div class="grid grid-cols-2 gap-3">${f('Due date','dueDate',t.dueDate,'date')}${f('Due time','dueTime',t.dueTime,'time')}${sel('Priority','priority',PRI,t.priority||'Medium')}${sel('Status','status',ST,t.status||'To Do')}${sel('Project','projectId',[['','None'],...S.projects.map(p=>[p.id,p.name])],t.projectId||'')}${sel('Category','category',CATS,t.category||'Work')}${sel('Event','eventId',[['','None'],...S.events.map(e=>[e.id,`${e.title} · ${e.startDate}`])],t.eventId||'')}</div>`+
 f('Tags (comma separated)','tags',(t.tags||[]).join(','))+ta('Subtasks (one per line, prefix [x] if done)','subtasks',(t.subtasks||[]).map(s=>(s.done?'[x] ':'')+s.t).join('\n')),
 v=>{if(!v.title.trim()){toast('Title is required','err');return false}
  const d={...v,title:v.title.trim(),tags:v.tags.split(',').map(x=>x.trim()).filter(Boolean),assignee:t.assignee||'Bilal',
   subtasks:v.subtasks.split('\n').map(x=>x.trim()).filter(Boolean).map(x=>({t:x.replace(/^\[x\]\s*/i,''),done:/^\[x\]/i.test(x)})),
   completedAt:v.status==='Completed'?(t.completedAt||Date.now()):null};
  t.id?Tasks.update(t.id,d):Tasks.create(d);toast(t.id?'Task updated':'Task created');render()},
 t.id?{del:()=>{Tasks.remove(t.id);toast('Task deleted');render()}}:{});}
function taskRow(t){const done=t.status==='Completed';
 return`<div class="flex items-center gap-3 py-2 border-b border-slate-200 dark:border-slate-700"><input type="checkbox" ${done?'checked':''} data-act="done" data-id="${esc(t.id)}" aria-label="Complete ${esc(t.title)}">
 <div class="flex-1 min-w-0 cursor-pointer" data-act="etask" data-id="${esc(t.id)}"><div class="truncate ${done?'line-through opacity-60':''}">${esc(t.title)}</div><div class="text-xs text-slate-500">${esc(t.dueDate||'')} ${esc(t.dueTime||'')} · ${esc(t.category)} · ${esc(projName(t.projectId))}${S.events.some(e=>e.id===t.eventId)?` · <i class="fa-regular fa-calendar"></i> ${esc(S.events.find(e=>e.id===t.eventId).title)}`:''}${t.subtasks?.length?` · ${t.subtasks.filter(s=>s.done).length}/${t.subtasks.length} subtasks`:''}</div></div>
 <span class="chip" style="color:${PC[t.priority]||PC.None}">${esc(t.priority||'None')}</span>${overdue(t)?'<span class="chip text-red-600">Overdue</span>':''}
 <button class="btn" data-act="dtask" data-id="${esc(t.id)}" aria-label="Delete"><i class="fa-solid fa-trash"></i></button></div>`}
PAGES.tasks=()=>{let L=S.tasks.filter(t=>tv.status==='All'||(tv.status==='Overdue'?overdue(t):tv.status==='Today'?t.dueDate===iso(new Date()):t.status===tv.status));
 const so={due:(a,b)=>(a.dueDate||'9').localeCompare(b.dueDate||'9'),priority:(a,b)=>PRI.indexOf(a.priority)-PRI.indexOf(b.priority),alpha:(a,b)=>a.title.localeCompare(b.title),created:(a,b)=>b.createdAt-a.createdAt};L=L.filter(t=>(tv.priority==='All'||t.priority===tv.priority)&&(tv.project==='All'||t.projectId===tv.project));L.sort(so[tv.sort]);
 const body=!S.tasks.length?empty('list-check','No tasks yet','Create your first task to start organizing your work.','<button class="btn btn-p" data-act="ntask">+ Create task</button>'):
  tv.view==='list'?`<div class="card">${L.map(taskRow).join('')||'<p class="text-slate-500">No tasks match this filter.</p>'}</div>`:
  `<div class="flex gap-3 overflow-x-auto">${ST.map(s=>`<div class="col card" data-col="${s}"><h3 class="font-semibold mb-2">${s} <span class="chip">${L.filter(t=>t.status===s).length}</span></h3>${L.filter(t=>t.status===s).map(t=>`<div draggable="true" data-drag="${t.id}" data-act="etask" data-id="${t.id}" class="card mb-2 cursor-grab" style="border-left:4px solid ${PC[t.priority]||PC.None}"><div>${esc(t.title)}</div><div class="text-xs text-slate-500">${esc(t.dueDate||'')}</div></div>`).join('')}</div>`).join('')}</div>`;
 $('#main').innerHTML=`<div class="flex flex-wrap gap-2 items-center mb-4"><h1 class="text-2xl font-semibold mr-auto">Tasks</h1>
 ${sel('','fs',['All','Today','Overdue',...ST],tv.status).replace('<select','<select data-flt="status" aria-label="Filter"')}${sel('','so',[['due','Due date'],['priority','Priority'],['alpha','A–Z'],['created','Newest']],tv.sort).replace('<select','<select data-flt="sort" aria-label="Sort"')}
 ${sel('','fp',[['All','All priorities'],...PRI],tv.priority).replace('<select','<select data-flt="priority" aria-label="Priority filter"')}${sel('','fj',[['All','All projects'],...S.projects.map(p=>[p.id,p.name])],tv.project).replace('<select','<select data-flt="project" aria-label="Project filter"')}
 <button class="btn" data-act="view">${tv.view==='list'?'Board':'List'} view</button><button class="btn btn-p" data-act="ntask">+ New task</button></div>${body}`};
Object.assign(ACT,{ntask:()=>openTask(),etask:id=>openTask(S.tasks.find(t=>t.id===id)),view:()=>{tv.view=tv.view==='list'?'board':'list';render()},
 done:id=>{const t=S.tasks.find(x=>x.id===id),c=t.status==='Completed';Tasks.update(id,{status:c?'To Do':'Completed',completedAt:c?null:Date.now()});if(!c)addNote(`Completed: ${t.title}`,'task');toast(c?'Task reopened':'Task completed');render()},
 dtask:id=>confirmBox('Delete this task? This action cannot be undone.',()=>{Tasks.remove(id);toast('Task deleted');render()})});
document.addEventListener('change',e=>{const k=e.target.dataset?.flt;if(k){tv[k]=e.target.value;render()}});
document.addEventListener('dragstart',e=>{const d=e.target.closest?.('[data-drag]');if(d)e.dataTransfer.setData('text/plain',d.dataset.drag)});
document.addEventListener('dragover',e=>{if(e.target.closest?.('[data-col]'))e.preventDefault()});
document.addEventListener('drop',e=>{const c=e.target.closest?.('[data-col]');if(!c)return;e.preventDefault();const id=e.dataTransfer.getData('text/plain');
 Tasks.update(id,{status:c.dataset.col,completedAt:c.dataset.col==='Completed'?Date.now():null});toast('Status set to '+c.dataset.col);render()});
