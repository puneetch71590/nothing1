export const INCOME=['Pocket money','Gifts','Rewards']
export const EXPENSE=['Food & snacks','Transportation','Books & education','Entertainment','Shopping','Other expenses']
const p2=n=>String(n).padStart(2,'0')
export const iso=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate())
export const addDays=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)}
export const today=()=>iso(new Date())
export const inr=n=>'₹'+(Math.round(n*100)/100).toLocaleString('en-IN')
export const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7)
export const daysBetween=(a,b)=>Math.round((new Date(b+'T00:00')-new Date(a+'T00:00'))/864e5)
const sum=(r,t)=>r.filter(x=>x.type===t).reduce((s,x)=>s+Number(x.amount),0)
export const totals=txs=>{const income=sum(txs,'in'),spent=sum(txs,'out');return{income,spent,balance:income-spent}}
export const inRange=(txs,a,b)=>txs.filter(t=>t.date>=a&&t.date<=b)
export const quickRange=k=>k==='today'?[today(),today()]:k==='week'?[addDays(-6),today()]:k==='month'?[today().slice(0,8)+'01',today()]:['','9999']
export const monthSpent=txs=>sum(inRange(txs,today().slice(0,8)+'01',today()),'out')
export function catData(txs){const m={};txs.filter(t=>t.type==='out').forEach(t=>m[t.category]=(m[t.category]||0)+Number(t.amount));const tot=Object.values(m).reduce((a,b)=>a+b,0);return Object.entries(m).map(([name,value])=>({name,value,pct:tot?Math.round(value/tot*100):0})).sort((a,b)=>b.value-a.value)}
export function series(txs,mode){const n={day:14,week:8,month:6}[mode],out=[],now=new Date()
for(let i=n-1;i>=0;i--){let from,to,name
if(mode==='day'){const d=new Date(now);d.setDate(d.getDate()-i);from=to=iso(d);name=from.slice(5)}
else if(mode==='week'){const e=new Date(now);e.setDate(e.getDate()-i*7);const s=new Date(e);s.setDate(s.getDate()-6);from=iso(s);to=iso(e);name=from.slice(5)}
else{const d=new Date(now.getFullYear(),now.getMonth()-i,1);from=iso(d);to=iso(new Date(d.getFullYear(),d.getMonth()+1,0));name=d.toLocaleString('en',{month:'short'})}
const r=inRange(txs,from,to);out.push({name,income:sum(r,'in'),expense:sum(r,'out')})}return out}
export function goalInfo(g){const target=Number(g.target),saved=Number(g.saved),remaining=Math.max(0,target-saved),days=daysBetween(today(),g.date),done=saved>=target
return{remaining,days,done,expired:!done&&days<0,pct:Math.min(100,Math.round(saved/target*100)),daily:done?0:days>0?Math.ceil(remaining/days):remaining}}
export function noSpendStreak(txs){if(!txs.length)return 0;const first=txs.map(t=>t.date).sort()[0];let c=0
for(let i=0;;i++){const d=addDays(-i);if(d<first||txs.some(t=>t.type==='out'&&t.date===d))break;c++}return c}
export function makeAlerts(txs,goals,budget){const a=[],push=(k,t)=>a.push({k,t})
goals.forEach(g=>{const i=goalInfo(g)
if(i.done)push('good',`Goal completed: ${g.name}. You saved ${inr(g.saved)}.`)
else if(i.expired)push('warn',`The deadline for "${g.name}" has passed. You are ${inr(i.remaining)} short — extend the date or add savings.`)
else if(i.days===0)push('warn',`"${g.name}" is due today and ${inr(i.remaining)} is still needed.`)
else{push('info',`Save ${inr(i.daily)} per day to reach "${g.name}" in ${i.days} day${i.days>1?'s':''}.`)
if(i.pct>=50)push('good',`"${g.name}" is ${i.pct}% complete.`)}})
const alloc=goals.reduce((s,g)=>s+Number(g.saved),0),t=totals(txs)
if(goals.length&&alloc>t.balance)push('warn',`Your goals hold ${inr(alloc)} but your balance is ${inr(t.balance)}. Check that the money you set aside is really there.`)
const cats=catData(txs);if(cats[0]&&cats[0].pct>=30)push('warn',`${cats[0].name} account for ${cats[0].pct}% of your total spending.`)
const ex=txs.filter(x=>x.type==='out');if(ex.length>=4){const avg=t.spent/ex.length,big=ex.filter(x=>x.date>=addDays(-6)&&x.amount>2*avg).sort((x,y)=>y.amount-x.amount)[0]
if(big)push('warn',`Unusual spending: ${inr(big.amount)} on ${big.category} is more than twice your average expense of ${inr(avg)}.`)}
const w=series(txs,'week'),cur=w[7].expense,prev=w[6].expense
if(prev>0&&cur>prev*1.3)push('warn',`You spent ${inr(cur)} in the last 7 days, up ${Math.round((cur/prev-1)*100)}% from the 7 days before.`)
if(txs.length){const last=txs.map(x=>x.date).sort().pop(),gap=daysBetween(last,today());if(gap>=3)push('info',`No transactions for ${gap} days. Log your recent spending to keep your numbers accurate.`)}
if(budget>0){const m=monthSpent(txs);if(m>budget)push('warn',`You are ${inr(m-budget)} over your ${inr(budget)} monthly budget.`);else if(m>=budget*.8)push('warn',`You have used ${Math.round(m/budget*100)}% of your monthly budget.`)}
const s=noSpendStreak(txs);if(s>=2)push('good',`${s}-day no-spend streak. Keep going!`)
return a}
const q=v=>`"${String(v).replace(/"/g,'""')}"`
export const toCSV=txs=>['date,type,category,amount,note',...txs.map(t=>[t.date,t.type,q(t.category),t.amount,q(/^[=+\-@]/.test(t.note||'')?"'"+t.note:t.note||'')].join(','))].join('\n')
export function validateTx(f){const e={}
if(!f.date||iso(new Date(f.date+'T00:00'))!==f.date||f.date>today())e.date='Choose a valid date that is not in the future.'
if(!['in','out'].includes(f.type))e.type='Choose money in or money out.'
if(!(f.type==='in'?INCOME:EXPENSE).includes(f.category))e.category='Choose a category.'
const a=Number(f.amount);if(f.amount===''||!isFinite(a)||a<=0)e.amount='Enter an amount greater than ₹0.'
return e}
function parseRow(l){const o=[];let c='',inq=false
for(let i=0;i<l.length;i++){const ch=l[i];if(inq){if(ch==='"'&&l[i+1]==='"'){c+='"';i++}else if(ch==='"')inq=false;else c+=ch}else if(ch==='"')inq=true;else if(ch===','){o.push(c);c=''}else c+=ch}o.push(c);return o}
export function fromCSV(text){const rows=text.split(/\r?\n/).filter(Boolean).slice(1),ok=[];let bad=0
rows.forEach(r=>{const[date,type,category,amount,note='']=parseRow(r),t={date,type,category,amount:Number(amount),note}
if(Object.keys(validateTx(t)).length)bad++;else ok.push({...t,id:uid(),ts:Date.now()})});return{ok,bad}}
export function demo(){const r=[[25,'in','Pocket money',2000,'Monthly allowance'],[12,'in','Gifts',500,'Birthday gift'],[0,'out','Food & snacks',45,'Canteen'],[1,'out','Transportation',30,'Auto'],[2,'out','Food & snacks',60,'Snacks with friends'],[3,'out','Entertainment',150,'Movie'],[5,'out','Books & education',220,'Notebooks'],[6,'out','Food & snacks',55,'Canteen'],[8,'out','Shopping',350,'Headphones'],[9,'out','Food & snacks',70,'Chaat'],[11,'out','Transportation',60,'Bus pass top-up'],[14,'out','Food & snacks',90,'Pizza share'],[17,'out','Other expenses',40,'Printout'],[20,'out','Entertainment',100,'Game credit'],[22,'out','Food & snacks',65,'Canteen']]
return{txs:r.map(([d,type,category,amount,note])=>({id:uid(),ts:Date.now(),demo:true,date:addDays(-d),type,category,amount,note})),
goals:[{id:uid(),demo:true,name:'Bluetooth speaker',target:1500,saved:400,date:addDays(20)}]}}
