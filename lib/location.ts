import type {Place} from './schema';
export type Fix = {latitude:number;longitude:number;accuracy:number;timestamp:number};
export const accuracyLabel=(accuracy?:number)=>accuracy===undefined?'':accuracy>=1000?'± '+(accuracy/1000).toFixed(1)+' km':'± '+Math.max(1,Math.ceil(accuracy))+' m';
export function coordinatesLabel(p:Pick<Place,'latitude'|'longitude'>){return p.latitude.toFixed(4)+'°, '+p.longitude.toFixed(4)+'°'}
export function distanceKm(lat1:number,lon1:number,lat2:number,lon2:number){const rad=Math.PI/180,a=Math.sin((lat2-lat1)*rad/2)**2+Math.cos(lat1*rad)*Math.cos(lat2*rad)*Math.sin((lon2-lon1)*rad/2)**2;return 12742*Math.asin(Math.sqrt(Math.min(1,Math.max(0,a))))}
export function deviceId(lat:number,lon:number){return -(1+Math.round((lat+90)*10000)*3600001+Math.round((lon+180)*10000))}
export function sameLocation(a:Place,b:Place){return (a.id===b.id&&a.id!==0)||distanceKm(a.latitude,a.longitude,b.latitude,b.longitude)<.13}
export function savedSnapshot(p:Place):Place{return p.source==='device'||p.id===0?{...p,source:'saved',id:deviceId(p.latitude,p.longitude),name:p.name==='Current location'?'Pinned location':p.name}:p}
export function bestFix(get:Geolocation,onDone:(fix:Fix)=>void,onError:(message:string)=>void,onProgress?:(fix:Fix)=>void){
 let best:Fix|undefined,watch:number|undefined,finished=false,timer:ReturnType<typeof setTimeout>|undefined;
 const cleanup=()=>{if(watch!==undefined)get.clearWatch(watch);if(timer!==undefined)clearTimeout(timer)};
 const finish=(message?:string)=>{if(finished)return;finished=true;cleanup();if(best)onDone(best);else onError(message||'Unable to find your location. Check location permissions and try search.')};
 timer=setTimeout(()=>finish('Location timed out. Check your device settings or search for your city.'),15000);
 try{
  watch=get.watchPosition(pos=>{if(finished)return;const {latitude,longitude,accuracy}=pos.coords;if(!Number.isFinite(latitude)||!Number.isFinite(longitude)||!Number.isFinite(accuracy)||accuracy<0)return;const fix={latitude,longitude,accuracy,timestamp:pos.timestamp};if(!best||fix.accuracy<best.accuracy){best=fix;onProgress?.(fix)}if(best.accuracy<=150)finish()},err=>{if(err.code===1)finish('Location permission denied. Allow location access in your browser or search for a city.');else if(err.code===2)finish('Location is unavailable on this device. Enable location services or search for a city.');else finish('Location timed out. Try again or search for a city.')},{enableHighAccuracy:true,maximumAge:0,timeout:15000});
  if(finished)cleanup();
 }catch{finish('This browser could not access location. Search for a city instead.')}
 return ()=>{finished=true;cleanup()};
}
