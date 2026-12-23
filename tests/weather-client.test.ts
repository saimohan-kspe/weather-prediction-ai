import {describe,it,expect,vi,afterEach} from 'vitest';
import {loadWeather,validWeatherLocation} from '@/lib/weather-client';
const place={id:1,name:'Test',latitude:17.385,longitude:78.4867};
afterEach(()=>vi.unstubAllGlobals());
describe('weather client reliability',()=>{
 it('reports authorization trouble rather than a JSON parsing error',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response('<html>sign in</html>',{status:401})));
 await expect(loadWeather(place)).rejects.toThrow('Sign in to Vercel');
 });
 it('retries a transient failure without creating placeholder weather',async()=>{
 const fetch=vi.fn().mockResolvedValueOnce(new Response(JSON.stringify({error:'temporary'}),{status:502})).mockResolvedValueOnce(new Response(JSON.stringify({error:'provider rate limit'}),{status:429}));
 vi.stubGlobal('fetch',fetch);await expect(loadWeather(place)).rejects.toThrow('provider rate limit');expect(fetch).toHaveBeenCalledTimes(2);
 });
 it('rejects invalid cached coordinates before making requests',async()=>{expect(validWeatherLocation({name:'x',id:1,latitude:91,longitude:0})).toBe(false);expect(validWeatherLocation(place)).toBe(true);});
})
