// Storage + service layer. Swap the bodies of these functions for fetch() calls to move to a backend.
const S={tasks:[],events:[],projects:[],notifications:[],settings:{}};
const CATS=['Work','Personal','Study','Meeting','Finance','Marketing','Development','Administration','Shopping','Other'];
const CATCOL={Work:'#4f46e5',Meeting:'#db2777',Study:'#d97706',Personal:'#16a34a',Finance:'#0891b2',Marketing:'#c026d3',Development:'#2563eb',Administration:'#7c3aed',Shopping:'#ea580c',Other:'#64748b'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const dayOff=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
function save(k){try{localStorage.setItem(k,JSON.stringify(S[k]))}catch(e){toast('Unable to save data','err')}}
const saveTasks=()=>save('tasks'),saveEvents=()=>save('events'),saveProjects=()=>save('projects');
function loadAll(){try{Object.keys(S).forEach(k=>{const v=localStorage.getItem(k);if(v){const parsed=JSON.parse(v);if(k==='settings'&&parsed&&typeof parsed==='object'&&!Array.isArray(parsed))S[k]=parsed;else if(Array.isArray(S[k])&&Array.isArray(parsed))S[k]=parsed}})}catch(e){console.error('Could not load planner data:',e)}
 if(!localStorage.getItem('seeded')){seed();localStorage.setItem('seeded','1')}}
function svc(k){return{get:()=>S[k],create:o=>{Object.assign(o,{id:uid(),createdAt:Date.now(),updatedAt:Date.now()});S[k].push(o);save(k);return o},
 update:(id,p)=>{const o=S[k].find(x=>x.id===id);if(o){Object.assign(o,p,{updatedAt:Date.now()});save(k)}return o},
 remove:id=>{S[k]=S[k].filter(x=>x.id!==id);save(k)}}}
const Tasks=svc('tasks'),Events=svc('events'),Projects=svc('projects');
function seed(){
 const p=[['Algorydhem Website','Active','#4f46e5'],['Social Media Campaign','Active','#db2777'],['Python Course','Planning','#16a34a'],['Student Management System','On Hold','#d97706']].map(([name,status,color])=>Projects.create({name,status,color,description:'',deadline:dayOff(30),priority:'High',members:['Bilal']}));
 [['Prepare Python Lecture',1,'17:00','High','To Do',2,'Study'],['Complete Website Homepage',0,'14:00','Urgent','In Progress',0,'Development'],['Review Student Admissions',-2,'10:00','Medium','To Do',3,'Administration'],['Create Social Media Post',3,'12:00','Low','Backlog',1,'Marketing'],['Prepare Excel Lecture',-1,'09:00','Medium','Completed',2,'Study']]
 .forEach(([title,d,dueTime,priority,status,pi,category])=>Tasks.create({title,description:'',dueDate:dayOff(d),dueTime,priority,status,category,projectId:p[pi%4].id,tags:['demo'],assignee:'Bilal',subtasks:[{t:'Draft',done:status==='Completed'},{t:'Review',done:status==='Completed'}],completedAt:status==='Completed'?Date.now():null}));
 [['Staff Meeting',0,'09:00','10:00','Meeting','daily'],['Python Class',0,'12:00','13:30','Study','weekly'],['Student Guidance',1,'17:00','18:00','Work','none'],['Marketing Meeting',2,'11:00','12:00','Meeting','none'],['Website Review',4,'15:00','16:00','Work','none']]
 .forEach(([title,d,startTime,endTime,category,repeat])=>Events.create({title,startDate:dayOff(d),startTime,endTime,category,repeat,location:'Sheikhupura',reminder:15,color:CATCOL[category]}));
}
