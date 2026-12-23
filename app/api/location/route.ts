import {NextRequest,NextResponse} from 'next/server';
import {coord} from '@/lib/schema';
import {distanceKm} from '@/lib/location';
import {rateLimit,invalid} from '@/lib/server';
import c0 from '@/data/cities-0.json';import c1 from '@/data/cities-1.json';import c2 from '@/data/cities-2.json';import c3 from '@/data/cities-3.json';import c4 from '@/data/cities-4.json';import c5 from '@/data/cities-5.json';import c6 from '@/data/cities-6.json';import c7 from '@/data/cities-7.json';import c8 from '@/data/cities-8.json';import c9 from '@/data/cities-9.json';import c10 from '@/data/cities-10.json';import c11 from '@/data/cities-11.json';
const cities=[...c0,...c1,...c2,...c3,...c4,...c5,...c6,...c7,...c8,...c9,...c10,...c11] as [number,number,string,string][];
const countryNames=new Intl.DisplayNames(['en'],{type:'region'});
// Only labels nearby cities using GeoNames public data; the weather location remains the device coordinates.
export async function GET(req:NextRequest){
 const limited=rateLimit(req,'location',15);if(limited)return limited;
 const q=req.nextUrl.searchParams;if(!q.get('lat')?.trim()||!q.get('lon')?.trim())return invalid('Latitude and longitude are required.');
 const v=coord.safeParse({lat:q.get('lat'),lon:q.get('lon')});if(!v.success)return invalid('Invalid coordinates.');
 const {lat,lon}=v.data;let closest:typeof cities[number]|undefined,dist=Infinity;
 for(const city of cities){if(Math.abs(city[0]-lat)>1)continue;const d=distanceKm(lat,lon,city[0],city[1]);if(d<dist){dist=d;closest=city}}
 // Never substitute a city as the actual GPS point; no invented locality or addresses.
 return NextResponse.json({nearby:closest&&dist<45?{name:closest[2],country:countryNames.of(closest[3])??closest[3],distanceKm:Math.round(dist*10)/10}:null},{headers:{'Cache-Control':'private, max-age=300'}});
}
