import {describe,it,expect,vi,afterEach} from 'vitest';
import {NextRequest} from 'next/server';
import {GET} from '@/app/api/rainfall/route';
afterEach(()=>vi.unstubAllGlobals());
describe('historical API',()=>{
 it('rejects invalid inputs without provider requests',async()=>{const fetch=vi.fn();vi.stubGlobal('fetch',fetch);expect((await GET(new NextRequest('http://localhost/api/rainfall?lat=91&lon=1'))).status).toBe(400);expect(fetch).not.toHaveBeenCalled()});
 it('aggregates historical archive and tomorrow inputs from validated responses',async()=>{
 const time=Array.from({length:24*45},(_,i)=>new Date(Date.UTC(2025,0,1,0)+i*3600000).toISOString().slice(0,16));
 const ftime=Array.from({length:72},(_,i)=>new Date(Date.UTC(2025,1,1)+i*3600000).toISOString().slice(0,16));
 vi.stubGlobal('fetch',vi.fn(async(url:URL)=>new Response(JSON.stringify(String(url).includes('archive-api')?{hourly:{time,relative_humidity_2m:time.map(()=>60),pressure_msl:time.map((_,i)=>1013-Math.floor(i/24)*.1),rain:time.map(()=>.1)}}:{current:{time:'2025-02-02T12:00'},hourly:{time:ftime,relative_humidity_2m:ftime.map(()=>70),pressure_msl:ftime.map((_,i)=>1013-Math.floor(i/24))}}))));
 const r=await GET(new NextRequest('http://localhost/api/rainfall?lat=17.38&lon=78.49'));expect(r.status).toBe(200);const x=await r.json();expect(x.rows.length).toBe(44);expect(x.forecast.date).toBe('2025-02-03');expect(x.forecast.drop).toBe(1);expect(x.rows[0].rain).toBeCloseTo(2.4);});
 it('returns a real failure instead of invented records',async()=>{vi.stubGlobal('fetch',vi.fn(async()=>new Response('Unavailable',{status:503})));expect((await GET(new NextRequest('http://localhost/api/rainfall?lat=17&lon=78'))).status).toBe(502)});
});
