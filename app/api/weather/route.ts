import {NextRequest,NextResponse} from 'next/server';
import {coord,forecastSchema,aqSchema} from '@/lib/schema';
import {rateLimit,fetchValidated,invalid,upstreamError} from '@/lib/server';
export async function GET(req:NextRequest){
 const limited=rateLimit(req,'weather');if(limited)return limited;
 const q=req.nextUrl.searchParams;
 if(!q.get('lat')?.trim()||!q.get('lon')?.trim())return invalid('Latitude and longitude are required.');
 const parsed=coord.safeParse({lat:q.get('lat'),lon:q.get('lon')});if(!parsed.success)return invalid('Invalid coordinates.');
 const {lat,lon}=parsed.data;
 const base={latitude:lat.toFixed(3),longitude:lon.toFixed(3),timezone:'auto'};
 const forecast=new URL('https://api.open-meteo.com/v1/forecast');
 forecast.search=new URLSearchParams({...base,forecast_days:'10',current:'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,precipitation,wind_speed_10m,wind_direction_10m,wind_gusts_10m,pressure_msl,cloud_cover',hourly:'temperature_2m,weather_code,precipitation_probability,visibility,uv_index,is_day,relative_humidity_2m,wind_speed_10m,precipitation',daily:'weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,uv_index_max,wind_speed_10m_max'}).toString();
 const air=new URL('https://air-quality-api.open-meteo.com/v1/air-quality');air.search=new URLSearchParams({...base,current:'us_aqi,pm2_5,pm10'}).toString();
 try{const [f,a]=await Promise.all([fetchValidated(forecast,forecastSchema,600),fetchValidated(air,aqSchema,1800,2500).catch(()=>null)]);return NextResponse.json({forecast:f,air:a?.current??null,fetchedAt:new Date().toISOString()},{headers:{'Cache-Control':'private, max-age=60'}});}catch(error){return upstreamError(error)}
}
