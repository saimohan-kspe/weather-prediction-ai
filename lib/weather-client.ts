import {forecastSchema,aqSchema,type Weather,type Place} from './schema';
/** Keep only verified, same-location forecasts in memory. Never fabricate weather. */
const recent=new Map<string,Weather>();
export const weatherKey=(p:Pick<Place,'latitude'|'longitude'>)=>p.latitude.toFixed(3)+','+p.longitude.toFixed(3);
export function lastWeather(p:Pick<Place,'latitude'|'longitude'>){return recent.get(weatherKey(p))||null;}
export function validWeatherLocation(p:unknown):p is Place{
 if(!p||typeof p!=='object')return false;const v=p as Place;
 return typeof v.name==='string'&&typeof v.id==='number'&&Number.isFinite(v.latitude)&&Math.abs(v.latitude)<=90&&Number.isFinite(v.longitude)&&Math.abs(v.longitude)<=180;
}
class WeatherRequestError extends Error{constructor(message:string,public retry=false){super(message)}}
export async function loadWeather(p:Place,signal?:AbortSignal,attempts=2):Promise<Weather>{
 if(!validWeatherLocation(p))throw new Error('Invalid location. Search for a city.');
 for(let i=0;i<attempts;i++){
  try{
   const timeout=AbortSignal.timeout(27000),s=signal?AbortSignal.any([signal,timeout]):timeout;
   const response=await fetch('/api/weather?lat='+p.latitude.toFixed(3)+'&lon='+p.longitude.toFixed(3),{signal:s,credentials:'same-origin',headers:{Accept:'application/json'}});
   let raw:unknown;try{raw=await response.json()}catch{throw new WeatherRequestError(response.status===401||response.status===403?'Sign in to Vercel to access the protected review.':'Weather service returned an unexpected response.',response.status>=500)}
   const d=raw as Partial<Weather>&{error?:string};
   if(!response.ok)throw new WeatherRequestError(d.error||(response.status===429?'Weather provider is busy. Please try again in a minute.':'Weather service temporarily unavailable.'),response.status>=500);
   const forecast=forecastSchema.safeParse(d.forecast);
   if(!forecast.success)throw new WeatherRequestError('The provider sent incomplete weather data. Retry shortly.',true);
   const air=d.air?aqSchema.safeParse({current:d.air}):null;
   const result={forecast:forecast.data,air:air?.success?air.data.current:null,fetchedAt:typeof d.fetchedAt==='string'?d.fetchedAt:new Date().toISOString()};
   recent.set(weatherKey(p),result);if(recent.size>20)recent.delete(recent.keys().next().value!);
   return result;
  }catch(e){
   if(signal?.aborted)throw e;
   const retry=e instanceof WeatherRequestError?e.retry:true;
   if(!retry||i===attempts-1)throw e instanceof Error?e:new Error('Weather could not load.');
   await new Promise<void>(resolve=>setTimeout(resolve,600));
  }
 }
 throw new Error('Weather could not load.');
}
