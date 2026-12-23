import {NextRequest,NextResponse} from 'next/server';
import {ZodType} from 'zod';
const limits=new Map<string,{count:number;until:number}>();
export function rateLimit(req:NextRequest,route:string,max=45){
 const now=Date.now(), ip=req.headers.get('x-forwarded-for')?.split(',')[0].trim()||'local';
 if(limits.size>2000){for(const [k,v] of limits)if(v.until<now)limits.delete(k);if(limits.size>2000)limits.clear()}
 const key=route+':'+ip; let entry=limits.get(key); if(!entry||entry.until<now){entry={count:0,until:now+60000};limits.set(key,entry)}
 if(++entry.count>max)return NextResponse.json({error:'Too many requests. Try again in a minute.'},{status:429,headers:{'Retry-After':String(Math.ceil((entry.until-now)/1000))}});
 return null;
}
export class ProviderRateLimit extends Error {}
export async function fetchValidated<T>(url:URL,schema:ZodType<T>,ttl:number,timeoutMs=12000):Promise<T>{
 const r=await fetch(url,{next:{revalidate:ttl},signal:AbortSignal.timeout(timeoutMs)});
 if(r.status===429)throw new ProviderRateLimit('Weather data provider is rate-limited. Please retry later.');
 if(!r.ok)throw new Error('Weather provider unavailable');
 return schema.parse(await r.json());
}
export function invalid(message:string){return NextResponse.json({error:message},{status:400});}
export function upstreamError(error?:unknown){if(error instanceof ProviderRateLimit)return NextResponse.json({error:'The weather provider is rate-limiting this server. Please retry later.'},{status:429,headers:{'Retry-After':'300','Cache-Control':'no-store'}});return NextResponse.json({error:'Live weather is temporarily unavailable. Please try again.'},{status:502,headers:{'Cache-Control':'no-store'}});}
