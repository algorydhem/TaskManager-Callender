let charts=[];
function drawCharts(){if(typeof Chart==='undefined')return;charts.forEach(c=>c.destroy());charts=[];
 const T=S.tasks,mk=(id,cfg)=>{const el=document.getElementById(id);if(el)charts.push(new Chart(el,cfg))};Chart.defaults.color=document.documentElement.classList.contains('dark')?'#cbd5e1':'#475569';
 const done=T.filter(t=>t.status==='Completed').length,od=T.filter(overdue).length,pending=T.filter(t=>!['Completed','Cancelled'].includes(t.status)&&!overdue(t)).length;
 mk('c1',{type:'doughnut',data:{labels:['Completed','Pending','Overdue','Cancelled'],datasets:[{data:[done,pending,od,T.filter(t=>t.status==='Cancelled').length],backgroundColor:['#16a34a','#4f46e5','#dc2626','#94a3b8']}]}});
 mk('c2',{type:'bar',data:{labels:CATS,datasets:[{label:'Tasks',data:CATS.map(c=>T.filter(t=>t.category===c).length),backgroundColor:'#4f46e5'}]},options:{plugins:{legend:{display:false}}}});
 const wk=[0,0,0,0,0,0,0];T.forEach(t=>{if(t.completedAt)wk[(new Date(t.completedAt).getDay()+6)%7]++});
 mk('c3',{type:'bar',data:{labels:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],datasets:[{label:'Completed',data:wk,backgroundColor:'#0d9488'}]},options:{plugins:{legend:{display:false}}}})}
PAGES.reports=()=>{const T=S.tasks,d=T.filter(t=>t.status==='Completed').length;
 $('#main').innerHTML=`<h1 class="text-2xl font-semibold mb-4">Reports</h1><p class="mb-4">${T.length} tasks · ${d} completed · ${T.filter(overdue).length} overdue · ${T.length?Math.round(d/T.length*100):0}% completion</p>
 <div class="grid gap-4 lg:grid-cols-3"><div class="card"><h3 class="font-semibold mb-2">Task completion</h3><canvas id="c1"></canvas></div><div class="card"><h3 class="font-semibold mb-2">Tasks by category</h3><canvas id="c2"></canvas></div><div class="card"><h3 class="font-semibold mb-2">Completed by weekday</h3><canvas id="c3"></canvas></div></div>
 <div class="card mt-4"><h3 class="font-semibold mb-2">Project progress</h3>${S.projects.map(p=>{const s=projStats(p);return`<div class="mb-2"><div class="text-sm">${esc(p.name)} — ${s.pct}% (${s.done}/${s.total})</div><div class="h-2 rounded bg-slate-200 dark:bg-slate-700"><div class="h-2 rounded" style="width:${s.pct}%;background:${safeColor(p.color)}"></div></div></div>`}).join('')||'<p class="text-slate-500">No projects yet.</p>'}</div>`;drawCharts()};
