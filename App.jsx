import {useState,useEffect,useMemo} from 'react'
import {PieChart,Pie,Cell,BarChart,Bar,XAxis,YAxis,Tooltip,ResponsiveContainer,AreaChart,Area} from 'recharts'
import {INCOME,EXPENSE,today,inr,uid,validateTx,totals,catData,series,goalInfo,makeAlerts,noSpendStreak,addDays,toCSV,fromCSV,demo,monthSpent,quickRange} from './utils/calc'

const COLORS=['#10b981','#38bdf8','#f59e0b','#a78bfa','#f43f5e','#94a3b8']
const NAV=[['dash','◧','Overview'],['tx','⇅','Transactions'],['goals','◎','Goals'],['stats','▤','Analytics'],['coach','✦','Coach'],['set','⚙','Settings']]
const useLS=(k,d)=>{const[v,setV]=useState(()=>{try{const s=localStorage.getItem(k);return s?JSON.parse(s):d}catch{return d}})
useEffect(()=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}},[k,v]);return[v,setV]}
const Modal=({title,onClose,children})=><div className="ov" onClick={onClose}><div className="modal" role="dialog" aria-label={title} onClick={e=>e.stopPropagation()}><h3>{title}</h3>{children}</div></div>
const F=({l,err,children})=><label className="f"><span>{l}</span>{children}{err&&<em>{err}</em>}</label>
const Empty=({t,b,on})=><div className="empty"><p>{t}</p>{b&&<button className="pri" onClick={on}>{b}</button>}</div>
const Tip=({formatter})=><Tooltip formatter={v=>inr(v)} contentStyle={{background:'#111a2c',border:'1px solid #26334a',borderRadius:10,color:'#e8eef7'}}/>

function TxForm({init,onSave,onClose}){
const[f,setF]=useState(init||{date:today(),type:'out',category:EXPENSE[0],amount:'',note:''}),[er,setEr]=useState({})
const set=(k,v)=>setF(p=>({...p,[k]:v,...(k==='type'?{category:v==='in'?INCOME[0]:EXPENSE[0]}:{})}))
const save=()=>{const e=validateTx(f);setEr(e);if(!Object.keys(e).length)onSave({...f,amount:Number(f.amount),note:(f.note||'').trim(),id:f.id||uid()})}
return<Modal title={f.id?'Edit transaction':'Add transaction'} onClose={onClose}>
<div className="seg"><button className={f.type==='in'?'on':''} onClick={()=>set('type','in')}>Money in</button><button className={f.type==='out'?'on':''} onClick={()=>set('type','out')}>Money out</button></div>
<F l="Date" err={er.date}><input type="date" max={today()} value={f.date} onChange={e=>set('date',e.target.value)}/></F>
<F l="Category" err={er.category}><select value={f.category} onChange={e=>set('category',e.target.value)}>{(f.type==='in'?INCOME:EXPENSE).map(c=><option key={c}>{c}</option>)}</select></F>
<F l="Amount (₹)" err={er.amount}><input type="number" min="0" step="0.01" inputMode="decimal" value={f.amount} onChange={e=>set('amount',e.target.value)}/></F>
<F l="Note (optional)"><input maxLength={80} value={f.note||''} onChange={e=>set('note',e.target.value)}/></F>
<div className="row"><button className="ghost" onClick={onClose}>Cancel</button><button className="pri" onClick={save}>Save transaction</button></div></Modal>}

const TxRow=({t,onEdit,onDel})=><div className="tx"><div><b>{t.note||t.category}</b><small>{t.category} · {t.date}</small></div>
<b className={t.type==='in'?'in':'out'}>{t.type==='in'?'+':'−'}{inr(t.amount)}</b>
{onEdit&&<><button aria-label="Edit" onClick={()=>onEdit(t)}>✎</button><button aria-label="Delete" onClick={()=>onDel(t)}>🗑</button></>}</div>

function Dash({txs,goals,cfg,add,load}){
const t=totals(txs),alloc=goals.reduce((s,g)=>s+Number(g.saved),0),tg=goals.reduce((s,g)=>s+Number(g.target),0),cats=catData(txs),ms=monthSpent(txs)
if(!txs.length)return<div className="card"><Empty t="No transactions yet. Add your pocket money or an expense to see your dashboard." b="Add transaction" on={add}/><Empty t="Or explore with fictional sample data." b="Load demo data" on={load}/></div>
return<><div className="g4">
<div className="card stat"><span>Total received</span><b className="in">{inr(t.income)}</b></div>
<div className="card stat"><span>Total spent</span><b className="out">{inr(t.spent)}</b></div>
<div className="card stat"><span>Current balance</span><b>{inr(t.balance)}</b></div>
<div className="card stat"><span>Set aside for goals</span><b>{inr(alloc)}</b></div></div>
<div className="g2"><div className="card"><h3>Spending by category</h3>{cats.length?<><ResponsiveContainer height={200}><PieChart><Pie data={cats} dataKey="value" innerRadius={50} outerRadius={85}>{cats.map((c,i)=><Cell key={c.name} fill={COLORS[i%6]}/>)}</Pie><Tip/></PieChart></ResponsiveContainer>
{cats.map((c,i)=><small key={c.name} style={{display:'inline-block',margin:'2px 10px 2px 0'}}><span style={{color:COLORS[i%6]}}>●</span> {c.name} {c.pct}%</small>)}</>:<Empty t="No spending yet."/>}</div>
<div className="card"><h3>Income vs expenses (6 months)</h3><ResponsiveContainer height={230}><BarChart data={series(txs,'month')}><XAxis dataKey="name" stroke="#8fa0b8"/><YAxis stroke="#8fa0b8" width={50}/><Tip/><Bar dataKey="income" fill="#10b981" radius={4}/><Bar dataKey="expense" fill="#f43f5e" radius={4}/></BarChart></ResponsiveContainer></div></div>
<div className="g2"><div className="card"><h3>Spending trend (14 days)</h3><ResponsiveContainer height={200}><AreaChart data={series(txs,'day')}><XAxis dataKey="name" stroke="#8fa0b8"/><YAxis stroke="#8fa0b8" width={50}/><Tip/><Area dataKey="expense" stroke="#10b981" fill="#10b98133"/></AreaChart></ResponsiveContainer></div>
<div className="card"><h3>Savings progress</h3>{goals.length?<><b>{inr(alloc)} of {inr(tg)}</b><div className="bar"><div style={{width:Math.min(100,Math.round(alloc/tg*100))+'%'}}/></div><small>Balance not set aside: {inr(Math.max(0,t.balance-alloc))}</small></>:<Empty t="Create a savings goal to track progress."/>}
{cfg.budget>0&&<><h3 style={{marginTop:18}}>Monthly budget</h3><b>{inr(ms)} of {inr(cfg.budget)}</b><div className="bar"><div style={{width:Math.min(100,ms/cfg.budget*100)+'%',background:ms>cfg.budget?'var(--bad)':undefined}}/></div></>}</div></div>
<div className="card"><h3>Recent transactions</h3>{[...txs].sort((a,b)=>b.date.localeCompare(a.date)||b.ts-a.ts).slice(0,5).map(x=><TxRow key={x.id} t={x}/>)}</div></>}

function Tx({txs,onEdit,onDel,add}){
const[q,setQ]=useState({s:'',type:'',cat:'',quick:'',from:'',to:''}),set=(k,v)=>setQ(p=>({...p,[k]:v,...(k==='quick'?{from:'',to:''}:k==='from'||k==='to'?{quick:''}:{})}))
const list=useMemo(()=>{const[qa,qb]=quickRange(q.quick),a=q.from||qa,b=q.to||qb,s=q.s.toLowerCase()
return txs.filter(t=>(!s||(t.note||'').toLowerCase().includes(s)||t.category.toLowerCase().includes(s))&&(!q.type||t.type===q.type)&&(!q.cat||t.category===q.cat)&&t.date>=a&&t.date<=b).sort((x,y)=>y.date.localeCompare(x.date)||y.ts-x.ts)},[txs,q])
return<><div className="filters"><input placeholder="Search description" value={q.s} onChange={e=>set('s',e.target.value)}/>
<select value={q.type} onChange={e=>set('type',e.target.value)}><option value="">All types</option><option value="in">Money in</option><option value="out">Money out</option></select>
<select value={q.cat} onChange={e=>set('cat',e.target.value)}><option value="">All categories</option>{[...INCOME,...EXPENSE].map(c=><option key={c}>{c}</option>)}</select>
<select value={q.quick} onChange={e=>set('quick',e.target.value)}><option value="">Any time</option><option value="today">Today</option><option value="week">Last 7 days</option><option value="month">This month</option></select>
<input type="date" aria-label="From" value={q.from} onChange={e=>set('from',e.target.value)}/><input type="date" aria-label="To" value={q.to} onChange={e=>set('to',e.target.value)}/>
<button className="ghost" onClick={()=>setQ({s:'',type:'',cat:'',quick:'',from:'',to:''})}>Clear filters</button></div>
<div className="card">{!txs.length?<Empty t="No transactions saved yet." b="Add transaction" on={add}/>:!list.length?<Empty t="No transactions match these filters. Try clearing them."/>:list.map(t=><TxRow key={t.id} t={t} onEdit={onEdit} onDel={onDel}/>)}</div></>}

function GoalForm({init,onSave,onClose}){
const[f,setF]=useState(init||{name:'',target:'',saved:0,date:''}),[er,setEr]=useState({}),set=(k,v)=>setF(p=>({...p,[k]:v}))
const save=()=>{const e={};if(!f.name.trim())e.name='Enter a goal name.';if(!(Number(f.target)>0))e.target='Target must be greater than ₹0.'
if(f.saved===''||Number(f.saved)<0)e.saved='Saved amount cannot be negative.';if(!f.date||isNaN(new Date(f.date)))e.date='Choose a target date.'
setEr(e);if(!Object.keys(e).length)onSave({...f,name:f.name.trim(),target:Number(f.target),saved:Number(f.saved),id:f.id||uid()})}
return<Modal title={f.id?'Edit goal':'New savings goal'} onClose={onClose}>
<F l="Goal name" err={er.name}><input value={f.name} maxLength={40} onChange={e=>set('name',e.target.value)}/></F>
<F l="Target amount (₹)" err={er.target}><input type="number" min="0" value={f.target} onChange={e=>set('target',e.target.value)}/></F>
<F l="Amount saved so far (₹)" err={er.saved}><input type="number" min="0" value={f.saved} onChange={e=>set('saved',e.target.value)}/></F>
<F l="Target date" err={er.date}><input type="date" value={f.date} onChange={e=>set('date',e.target.value)}/></F>
<div className="row"><button className="ghost" onClick={onClose}>Cancel</button><button className="pri" onClick={save}>Save goal</button></div></Modal>}

function Goals({goals,setGoals}){
const[form,setForm]=useState(null),save=g=>{setGoals(p=>p.some(x=>x.id===g.id)?p.map(x=>x.id===g.id?g:x):[...p,g]);setForm(null)}
return<>{form&&<GoalForm init={form.id?form:null} onSave={save} onClose={()=>setForm(null)}/>}
<div className="row" style={{justifyContent:'flex-start',marginTop:0,marginBottom:14}}><button className="pri" onClick={()=>setForm({})}>New goal</button></div>
{!goals.length?<div className="card"><Empty t="No goals yet. Set a target and a deadline to get a daily savings amount."/></div>:
<div className="g2">{goals.map(g=>{const i=goalInfo(g);return<div className="card" key={g.id}><h3>{g.name} {i.done&&'✅'}</h3>
<b>{inr(g.saved)}</b> <small>of {inr(g.target)}</small><div className="bar"><div style={{width:i.pct+'%'}}/></div>
<p style={{margin:'6px 0',lineHeight:1.7}}>{i.pct}% complete<br/>Remaining: {inr(i.remaining)}<br/>{i.done?'Completed':i.expired?`Expired ${-i.days} day(s) ago`:i.days===0?'Due today':`${i.days} days left`}<br/>Needed per day: {i.done?'—':i.expired?'Deadline passed':inr(i.daily)}</p>
<div className="row" style={{marginTop:8}}><button className="ghost" onClick={()=>setForm(g)}>Edit</button><button className="ghost" onClick={()=>window.confirm(`Delete goal "${g.name}"?`)&&setGoals(p=>p.filter(x=>x.id!==g.id))}>Delete</button></div></div>})}</div>}</>}

function Stats({txs}){
const[m,setM]=useState('day'),cats=catData(txs)
return<><div className="seg" style={{maxWidth:360,marginBottom:14}}>{[['day','Daily'],['week','Weekly'],['month','Monthly']].map(([k,l])=><button key={k} className={m===k?'on':''} onClick={()=>setM(k)}>{l}</button>)}</div>
<div className="card" style={{marginBottom:14}}><h3>Income and expenses</h3><ResponsiveContainer height={260}><BarChart data={series(txs,m)}><XAxis dataKey="name" stroke="#8fa0b8"/><YAxis stroke="#8fa0b8" width={50}/><Tip/><Bar dataKey="income" fill="#10b981" radius={4}/><Bar dataKey="expense" fill="#f43f5e" radius={4}/></BarChart></ResponsiveContainer></div>
<div className="card"><h3>Where your money goes</h3>{cats.length?cats.map(c=><div key={c.name}><small>{c.name} — {inr(c.value)} ({c.pct}%)</small><div className="bar"><div style={{width:c.pct+'%'}}/></div></div>):<Empty t="Add expenses to see category percentages."/>}</div></>}

function Coach({txs,goals,alerts}){
const t=totals(txs),now=new Date(),dim=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),ms=monthSpent(txs),proj=ms/now.getDate()*dim
const last30=txs.filter(x=>x.type==='out'&&x.date>=addDays(-29)).reduce((s,x)=>s+x.amount,0)
const mi=series(txs,'month')[5].income,rate=mi>0?Math.round((mi-ms)/mi*100):null,top=catData(txs)[0],streak=noSpendStreak(txs)
const badges=[['First transaction',txs.length>0],['3-day no-spend streak',streak>=3],['7-day no-spend streak',streak>=7],['First goal completed',goals.some(g=>goalInfo(g).done)],['₹1,000 set aside',goals.reduce((s,g)=>s+g.saved,0)>=1000]]
return<><div className="card" style={{marginBottom:14}}><h3>Alerts</h3>{alerts.length?alerts.map((a,i)=><div key={i} className={'al '+a.k}>{a.t}</div>):<Empty t="No alerts yet. Add transactions and goals to get advice."/>}</div>
<div className="card" style={{marginBottom:14}}><h3>Your numbers</h3>{txs.length?<ul style={{lineHeight:1.9,paddingLeft:18}}><li>Average daily spending over the last 30 days: {inr(last30/30)}.</li>
<li>At this pace you will spend about {inr(proj)} this month ({inr(ms)} so far).</li>{rate!==null&&<li>This month you have kept {rate}% of the money you received.</li>}
{top&&<li>Your biggest category is {top.name} at {inr(top.value)}. Trimming it by 10% would save {inr(top.value*.1)}.</li>}<li>Current balance: {inr(t.balance)}.</li></ul>:<Empty t="Your recommendations appear after your first transactions."/>}</div>
<div className="card"><h3>Badges</h3>{badges.map(([n,on])=><span key={n} className={'badge '+(on?'on':'')}>{on?'★':'☆'} {n}</span>)}</div></>}

function Settings({txs,setTxs,goals,setGoals,cfg,setCfg}){
const[msg,setMsg]=useState('')
const exp=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([toCSV(txs)],{type:'text/csv'}));a.download='moneywise-transactions.csv';a.click();URL.revokeObjectURL(a.href)}
const imp=e=>{const f=e.target.files[0];if(!f)return;f.text().then(x=>{const{ok,bad}=fromCSV(x);setTxs(p=>[...p,...ok]);setMsg(`Imported ${ok.length} transaction(s). Skipped ${bad} invalid row(s).`)}).catch(()=>setMsg('Could not read that file.'));e.target.value=''}
const load=()=>{const d=demo();setTxs(p=>[...p,...d.txs]);setGoals(p=>[...p,...d.goals])}
return<div className="g2"><div className="card"><h3>Preferences</h3><F l="Theme"><select value={cfg.theme} onChange={e=>setCfg({...cfg,theme:e.target.value})}><option value="dark">Dark</option><option value="light">Light</option></select></F>
<F l="Monthly spending budget (₹, 0 to turn off)"><input type="number" min="0" value={cfg.budget} onChange={e=>setCfg({...cfg,budget:Math.max(0,Number(e.target.value)||0)})}/></F></div>
<div className="card"><h3>Your data</h3><div className="row" style={{justifyContent:'flex-start'}}><button className="ghost" onClick={exp} disabled={!txs.length}>Export CSV</button><label className="ghost">Import CSV<input type="file" accept=".csv" hidden onChange={imp}/></label></div>{msg&&<p>{msg}</p>}
<div className="row" style={{justifyContent:'flex-start'}}><button className="ghost" onClick={load}>Load demo data</button><button className="ghost" onClick={()=>{setTxs(p=>p.filter(x=>!x.demo));setGoals(p=>p.filter(x=>!x.demo))}}>Remove demo data</button>
<button className="ghost" onClick={()=>window.confirm('Delete ALL transactions and goals?')&&(setTxs([]),setGoals([]))}>Erase everything</button></div></div></div>}

export default function App(){
const[txs,setTxs]=useLS('mw_tx',[]),[goals,setGoals]=useLS('mw_goals',[]),[cfg,setCfg]=useLS('mw_cfg',{theme:'dark',budget:0}),[page,setPage]=useState('dash'),[form,setForm]=useState(null)
useEffect(()=>{document.documentElement.dataset.theme=cfg.theme},[cfg.theme])
const alerts=useMemo(()=>makeAlerts(txs,goals,cfg.budget),[txs,goals,cfg.budget]),n=alerts.filter(a=>a.k==='warn').length
const save=t=>{setTxs(p=>p.some(x=>x.id===t.id)?p.map(x=>x.id===t.id?{...x,...t}:x):[...p,{...t,ts:Date.now()}]);setForm(null)}
const del=t=>window.confirm(`Delete "${t.note||t.category}" (${inr(t.amount)})?`)&&setTxs(p=>p.filter(x=>x.id!==t.id))
const load=()=>{const d=demo();setTxs(p=>[...p,...d.txs]);setGoals(p=>[...p,...d.goals])},add=()=>setForm({})
const title=NAV.find(x=>x[0]===page)[2]
return<div className="app"><nav className="side"><div className="logo">Money<b>Wise</b></div>{NAV.map(([k,i,l])=><button key={k} className={'nav '+(page===k?'on':'')} onClick={()=>setPage(k)}><span>{i}</span>{l}</button>)}</nav>
<main><div className="top"><h1>{title}<br/><small>{new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</small></h1>
<button className="bell" aria-label="Alerts" onClick={()=>setPage('coach')}>🔔{n>0&&<i>{n}</i>}</button><button className="pri" onClick={add}>+ Add transaction</button></div>
{form&&<TxForm init={form.id?form:null} onSave={save} onClose={()=>setForm(null)}/>}
{page==='dash'&&<Dash txs={txs} goals={goals} cfg={cfg} add={add} load={load}/>}
{page==='tx'&&<Tx txs={txs} onEdit={setForm} onDel={del} add={add}/>}
{page==='goals'&&<Goals goals={goals} setGoals={setGoals}/>}
{page==='stats'&&<Stats txs={txs}/>}
{page==='coach'&&<Coach txs={txs} goals={goals} alerts={alerts}/>}
{page==='set'&&<Settings {...{txs,setTxs,goals,setGoals,cfg,setCfg}}/>}</main></div>}
