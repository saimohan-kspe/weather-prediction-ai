import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {coord} from '@/lib/schema';
import {rateLimit,fetchValidated,invalid,upstreamError} from '@/lib/server';
import {aggregateHours} from '@/lib/rainfall';
const values=z.array(z.number().nullable());
const history=z.object({hourly:z.object({time:z.array(z.string()),relative_humidity_2m:values,pressure_msl:values,rain:values})}).refine(x=>Object.values(x.hourly).every(v=>v.length===x.hourly.time.length),'Misaligned history');
const future=z.object({current:z.object({time:z.string()}),hourly:z.object({time:z.array(z.string()),relative_humidity_2m:values,pressure_msl:values})}).refine(x=>Object.values(x.hourly).every(v=>v.length===x.hourly.time.length),'Misaligned forecast');
const date=(d:number)=>new Date(d).toISOString().slice(0,10);
export async function GET(req:NextRequest){
 const limited=rateLimit(req,'rainfall',8);if(limited)return limited;
 const q=req.nextUrl.searchParams;if(!q.get('lat')?.trim()||!q.get('lon')?.trim())return invalid('Coordinates required.');
 const p=coord.safeParse({lat:q.get('lat'),lon:q.get('lon')});if(!p.success)return invalid('Invalid coordinates.');
 const base={latitude:p.data.lat.toFixed(2),longitude:p.data.lon.toFixed(2),timezone:'auto'};
 const end=Date.now()-9*86400000,start=end-730*86400000;
 const archive=new URL('https://archive-api.open-meteo.com/v1/archive');archive.search=new URLSearchParams({...base,start_date:date(start),end_date:date(end),models:'era5',hourly:'relative_humidity_2m,pressure_msl,rain'}).toString();
 const forecast=new URL('https://api.open-meteo.com/v1/forecast');forecast.search=new URLSearchParams({...base,past_days:'1',forecast_days:'2',current:'temperature_2m',hourly:'relative_humidity_2m,pressure_msl'}).toString();
 try{
  const [h,f]=await Promise.all([fetchValidated(archive,history,86400),fetchValidated(forecast,future,600).catch(()=>null)]);
  const rows=aggregateHours(h.hourly);
  if(rows.length<40)throw Error('Insufficient archive records');
  const dates=f?aggregateHours(f.hourly):[];const next=dates.find(d=>d.date>f!.current.time.slice(0,10));
  return NextResponse.json({rows,forecast:next?{date:next.date,humidity:next.humidity,drop:next.drop}:null,source:'Open-Meteo ERA5 reanalysis (model-derived historical data)',start:rows[0].date,end:rows[rows.length-1].date},{headers:{'Cache-Control':'private, max-age=300'}});
 }catch(e){return upstreamError(e)}
}
