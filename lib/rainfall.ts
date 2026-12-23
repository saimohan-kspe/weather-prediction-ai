/** Project 18 educational models; never used for SkyCast's live forecasts. */
export type RainRow={date:string;humidity:number;drop:number;rain:number};
export type Input={humidity:number;drop:number};
export const THRESHOLD=20;
export const textbook:RainRow[]=[[40,1,2],[50,3,15],[60,2,16],[80,4,33],[90,6,42]].map(([humidity,drop,rain],i)=>({date:'W'+(i+1),humidity,drop,rain}));
export const mean=(a:number[])=>a.reduce((s,v)=>s+v,0)/a.length;
export const variance=(a:number[])=>{const m=mean(a);return a.length>1?a.reduce((s,v)=>s+(v-m)**2,0)/(a.length-1):0};
const dot=(a:number[],b:number[])=>a.reduce((s,v,i)=>s+v*b[i],0);
const cov=(a:number[],b:number[])=>{const ma=mean(a),mb=mean(b);return a.reduce((s,v,i)=>s+(v-ma)*(b[i]-mb),0)/(a.length-1)};
const sigmoid=(z:number)=>1/(1+Math.exp(-Math.max(-500,Math.min(500,z))));
const mse=(y:number[],p:number[])=>mean(y.map((v,i)=>(v-p[i])**2));
const cross=(y:number[],p:number[])=>mean(y.map((v,i)=>-v*Math.log(Math.max(1e-12,p[i]))-(1-v)*Math.log(Math.max(1e-12,1-p[i]))));
const vec=(r:Input)=>[1,r.humidity/10,r.drop];
export function solve(A:number[][],y:number[]){
 const m=A.map((r,i)=>[...r,y[i]]);const n=y.length;
 for(let k=0;k<n;k++){let p=k; for(let i=k+1;i<n;i++)if(Math.abs(m[i][k])>Math.abs(m[p][k]))p=i;[m[k],m[p]]=[m[p],m[k]];const v=m[k][k];if(Math.abs(v)<1e-10)throw Error('Insufficient independent feature variation.');m[k]=m[k].map(x=>x/v);for(let i=0;i<n;i++){if(i!==k){const q=m[i][k];m[i]=m[i].map((x,j)=>x-q*m[k][j]);}}}return m.map(r=>r[n]);
}
function normal(A:number[][],y:number[]){
 const columns=A[0].map((_,i)=>A.map(r=>r[i]));
 return solve(columns.map(c=>columns.map(d=>dot(c,d))),columns.map(c=>dot(c,y)));
}
function grad(A:number[][],y:number[],w:number[],logistic=false){
 const errors=A.map((a,i)=>(logistic?sigmoid(dot(a,w)):dot(a,w))-y[i]);
 return w.map((_,j)=>mean(errors.map((e,i)=>e*A[i][j]))*(logistic?1:2));
}
function descend(A:number[][],y:number[],steps:number,rate:number,logistic=false,start?:number[]){
 let w=start||A[0].map(()=>0);const series:{step:number;loss:number;weights:number[]}[]=[];
 for(let i=0;i<=steps;i++){if(i<=3||i===steps||i%Math.max(1,Math.floor(steps/35))===0){const p=A.map(a=>logistic?sigmoid(dot(a,w)):dot(a,w));series.push({step:i,loss:logistic?cross(y,p):mse(y,p),weights:[...w]})}if(i<steps){const g=grad(A,y,w,logistic);w=w.map((v,j)=>v-rate*g[j]);}}
 return {w,series};
}
export function pca(rows:RainRow[]){
 const x=rows.map(r=>r.humidity/10),z=rows.map(r=>r.drop);
 const a=variance(x),b=cov(x,z),d=variance(z),s=Math.hypot(a-d,2*b),l1=(a+d+s)/2,l2=Math.max(0,(a+d-s)/2);
 let v=[b,l1-a];if(Math.hypot(...v)<1e-10)v=a>=d?[1,0]:[0,1];v=v.map(x=>x/Math.hypot(...v));if(v[0]<0)v=v.map(x=>-x);
 const mx=mean(x),mz=mean(z);return {means:[mx,mz],covariance:[[a,b],[b,d]],eigenvalues:[l1,l2],pc1:v,explained:a+d?l1/(a+d):0,singular:[Math.sqrt(l1*(rows.length-1)),Math.sqrt(l2*(rows.length-1))],scores:rows.map((r,i)=>({date:r.date,score:dot(v,[x[i]-mx,z[i]-mz]),rain:r.rain}))};
}
function bayes(train:RainRow[],query:Input,oneFeature=false){
 const cls=[0,1].map(c=>train.filter(r=>Number(r.rain>=THRESHOLD)===c));
 if(cls.some(a=>a.length<2))return null;
 const q=vec(query).slice(1,oneFeature?2:3);
 const logs=cls.map(g=>Math.log(g.length/train.length)+q.reduce((sum,v,j)=>{const a=g.map(r=>vec(r)[j+1]);const m=mean(a),s=Math.max(1e-6,variance(a));return sum-.5*(Math.log(2*Math.PI*s)+(v-m)**2/s)},0));
 return sigmoid(logs[1]-logs[0]);
}
export function textbookAnalysis(query:Input){
 const A=textbook.map(vec),y=textbook.map(r=>r.rain),w=normal(A,y),labels=y.map(v=>Number(v>=THRESHOLD));
 const first=A[0].slice(1),last=A[4].slice(1);
 const lA=A.map(r=>r.slice(0,2)),wl=[-14,2],lg=grad(lA,labels,wl,true),lu=wl.map((v,j)=>v-.5*lg[j]);
 const nw=[-13.5,2,.2],na=sigmoid(dot(A[3],nw)),ng=A[3].map(v=>(na-1)*v);const nupdated=nw.map((v,i)=>v-.1*ng[i]);
 const predicted=A.map(x=>dot(x,w)),loss=mse(y,predicted),sse=loss*y.length,sst=y.reduce((s,v)=>s+(v-mean(y))**2,0);
 return {w,predicted,loss,r2:1-sse/sst,exact:solve([A[0],A[2],A[4]],[y[0],y[2],y[4]]),dot:dot(first,last),cos:dot(first,last)/(Math.hypot(...first)*Math.hypot(...last)),pca:pca(textbook),initialLoss:mean(y.map(v=>v*v)),initialGradient:grad(A,y,[0,0,0]),gd:descend(A,y,54299,.005),avg:mean(y),variance:variance(y),cov:cov(textbook.map(r=>r.humidity/10),y),residualS:Math.sqrt(sse/2),rain:dot(vec(query),w),bayes:bayes(textbook,query,true),logistic:sigmoid(dot(vec(query).slice(0,2),lu)),logisticLoss:cross(labels,lA.map(r=>sigmoid(dot(r,wl)))),logisticGradient:lg,neuron:sigmoid(dot(vec(query),nw)),neuronActivation:na,neuronGradient:ng,neuronUpdated:nupdated};
}
export function fitHistory(rows:RainRow[]){
 if(rows.length<40)throw Error('At least 40 complete historical days are needed.');
 const n=Math.floor(rows.length*.8),train=rows.slice(0,n),test=rows.slice(n),y=train.map(r=>r.rain),labels=y.map(v=>Number(v>=THRESHOLD));
 const raw=train.map(vec),mu=[mean(train.map(r=>r.humidity/10)),mean(train.map(r=>r.drop))],sd=[Math.sqrt(variance(train.map(r=>r.humidity/10)))||1,Math.sqrt(variance(train.map(r=>r.drop)))||1];
 const norm=(r:Input)=>[1,(r.humidity/10-mu[0])/sd[0],(r.drop-mu[1])/sd[1]];
 const A=train.map(norm),w=normal(A,y),ordinary=[w[0]-w[1]*mu[0]/sd[0]-w[2]*mu[1]/sd[1],w[1]/sd[0],w[2]/sd[1]];
 const gd=descend(A,y,200,.1);
 const both=labels.includes(0)&&labels.includes(1);
 const logistic=both?descend(A,labels,600,.2,true):null;
 // Single-neuron stochastic gradient descent, separate demonstration with identical sigmoid architecture.
 let neuron=[0,.1,-.1];if(both){for(let e=0;e<80;e++)for(let i=0;i<A.length;i++){const p=sigmoid(dot(A[i],neuron)),g=p-labels[i];neuron=neuron.map((v,j)=>v-.025*g*A[i][j]);}}
 const predict=(q:Input)=>({rain:Math.max(0,dot(norm(q),w)),bayes:bayes(train,q),logistic:logistic?sigmoid(dot(norm(q),logistic.w)):null,neuron:both?sigmoid(dot(norm(q),neuron)):null});
 const actual=test.map(r=>r.rain),pred=test.map(predict),predRain=pred.map(p=>p.rain),m=mse(actual,predRain),sst=actual.reduce((s,v)=>s+(v-mean(actual))**2,0);
 const acc=(p:(v:(typeof pred)[number])=>boolean|null)=>{const v=pred.map(p);const measured=v.map((x,i)=>x===null?null:Number(x===(actual[i]>=THRESHOLD))).filter((x):x is number=>x!==null);return measured.length?mean(measured):null;};
 const base=mean(actual.map(v=>Number(v<THRESHOLD)));
 const classStats=(fn:(v:(typeof pred)[number])=>boolean|null)=>{let tp=0,fp=0,tn=0,fnc=0,unavailable=0;pred.forEach((v,i)=>{const p=fn(v),t=actual[i]>=THRESHOLD;if(p===null){unavailable++;return;}if(p&&t)tp++;else if(p&&!t)fp++;else if(!p&&t)fnc++;else tn++});return {tp,fp,tn,fn:fnc,unavailable,recall:tp+fnc?tp/(tp+fnc):null,precision:tp+fp?tp/(tp+fp):null}};
 const classifierStats={linear:classStats(p=>p.rain>=THRESHOLD),bayes:classStats(p=>p.bayes===null?null:p.bayes>=.5),logistic:classStats(p=>p.logistic===null?null:p.logistic>=.5),neuron:classStats(p=>p.neuron===null?null:p.neuron>=.5)};
 return {train:n,test:test.length,first:rows[0].date,last:rows[rows.length-1].date,testStart:test[0].date,weights:ordinary,pca:pca(train),initialLoss:mean(y.map(v=>v*v)),gradient:grad(raw,y,[0,0,0]),gd:gd.series,mean:mean(y),variance:variance(y),covariance:cov(train.map(r=>r.humidity/10),y),rainy:labels.filter(Boolean).length,metrics:{mae:mean(actual.map((r,i)=>Math.abs(r-predRain[i]))),rmse:Math.sqrt(m),r2:sst?1-m*actual.length/sst:null,baseline:base,linear:acc(p=>p.rain>=THRESHOLD),bayes:acc(p=>p.bayes===null?null:p.bayes>=.5),logistic:acc(p=>p.logistic===null?null:p.logistic>=.5),neuron:acc(p=>p.neuron===null?null:p.neuron>=.5)},classifierStats,validation:test.map((r,i)=>({...r,predicted:predRain[i]})),predict};
}
export function aggregateHours(hourly:{time:string[];relative_humidity_2m:(number|null)[];pressure_msl:(number|null)[];rain?:(number|null)[]}){
 const days=new Map<string,{h:number[];p:number[];r:number[]}>();
 hourly.time.forEach((t,i)=>{const day=t.slice(0,10);const h=hourly.relative_humidity_2m[i],p=hourly.pressure_msl[i],r=hourly.rain?.[i];if(h==null||p==null||(hourly.rain&&r==null))return;const d=days.get(day)||{h:[],p:[],r:[]};d.h.push(h);d.p.push(p);if(r!=null)d.r.push(r);days.set(day,d)});
 const daily=[...days].filter(([,d])=>d.h.length>=23&&d.h.length<=25).map(([date,d])=>({date,humidity:mean(d.h),pressure:mean(d.p),rain:d.r.length?d.r.reduce((s,v)=>s+v,0):0}));
 return daily.slice(1).filter((r,i)=>(Date.parse(r.date)-Date.parse(daily[i].date))===86400000).map(r=>{const i=daily.findIndex(d=>d.date===r.date);return {date:r.date,humidity:r.humidity,drop:daily[i-1].pressure-r.pressure,rain:r.rain}});
}
