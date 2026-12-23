import {describe,it,expect,vi} from 'vitest';
import {bestFix,accuracyLabel,deviceId,sameLocation,savedSnapshot,distanceKm} from '@/lib/location';
describe('location accuracy and saved pins',()=>{
 it('requests fresh high-accuracy GPS and prefers the better fix',()=>{
  let receive:PositionCallback=()=>{},options:PositionOptions|undefined;
  const clear=vi.fn(),done=vi.fn(),error=vi.fn();
  const fake={watchPosition:(cb:PositionCallback,_err:PositionErrorCallback,o:PositionOptions)=>{receive=cb;options=o;return 19},clearWatch:clear} as unknown as Geolocation;
  bestFix(fake,done,error);
  expect(options).toEqual({enableHighAccuracy:true,maximumAge:0,timeout:15000});
  const position=(accuracy:number)=>({coords:{latitude:17.38,longitude:78.48,accuracy},timestamp:1234}) as GeolocationPosition;
  receive(position(4200)); expect(done).not.toHaveBeenCalled();
  receive(position(55));expect(done).toHaveBeenCalledWith({latitude:17.38,longitude:78.48,accuracy:55,timestamp:1234});expect(clear).toHaveBeenCalledWith(19);expect(error).not.toHaveBeenCalled();
 });
 it('labels real uncertainty, not fabricated accuracy',()=>{expect(accuracyLabel(55)).toBe('± 55 m');expect(accuracyLabel(2100)).toBe('± 2.1 km')});
 it('pins independent current locations and prevents coordinate duplicates',()=>{const a={id:0,name:'Current location',latitude:17.38,longitude:78.48,source:'device' as const};const b={...a,latitude:19.07,longitude:72.88};const p=savedSnapshot(a);expect(p.source).toBe('saved');expect(p.id).toBe(deviceId(a.latitude,a.longitude));expect(p.id).not.toBe(savedSnapshot(b).id);expect(sameLocation(p,a)).toBe(true);expect(sameLocation(p,b)).toBe(false)});
 it('calculates realistic great circle distance',()=>{expect(distanceKm(17.38,78.48,17.38,78.48)).toBe(0);expect(distanceKm(0,0,0,1)).toBeCloseTo(111.2,0)});
});
