import {z} from 'zod';
const n=z.number().finite().nullable(), arr=z.array(n), times=z.array(z.string());
export const coord=z.object({lat:z.coerce.number().finite().min(-90).max(90),lon:z.coerce.number().finite().min(-180).max(180)});
export const placeSchema=z.object({id:z.number(),name:z.string(),latitude:z.number(),longitude:z.number(),country:z.string().optional(),admin1:z.string().optional(),timezone:z.string().optional(),source:z.enum(["device","saved","search"]).optional(),accuracy:z.number().finite().nonnegative().optional(),detectedAt:z.number().optional(),nearbyDistance:z.number().optional()});
export type Place=z.infer<typeof placeSchema>;
export const searchSchema=z.object({results:z.array(placeSchema).optional()});
export const forecastSchema=z.object({
 timezone:z.string(),utc_offset_seconds:z.number(),
 current:z.object({time:z.string(),temperature_2m:n,relative_humidity_2m:n,apparent_temperature:n,is_day:n,weather_code:n,precipitation:n,wind_speed_10m:n,wind_direction_10m:n,wind_gusts_10m:n,pressure_msl:n,cloud_cover:n}),
 hourly:z.object({time:times,temperature_2m:arr,weather_code:arr,precipitation_probability:arr,visibility:arr,uv_index:arr,is_day:arr,relative_humidity_2m:arr,wind_speed_10m:arr,precipitation:arr}),
 daily:z.object({time:times,weather_code:arr,temperature_2m_max:arr,temperature_2m_min:arr,sunrise:z.array(z.string().nullable()),sunset:z.array(z.string().nullable()),precipitation_probability_max:arr,uv_index_max:arr,wind_speed_10m_max:arr})
}).superRefine((v,ctx)=>{for(const group of [v.hourly,v.daily])for(const [key,values] of Object.entries(group))if(values.length!==group.time.length)ctx.addIssue({code:'custom',message:'Misaligned '+key});});
export const aqSchema=z.object({current:z.object({time:z.string(),us_aqi:n,pm2_5:n,pm10:n})});
export type Forecast=z.infer<typeof forecastSchema>;
export type Air=z.infer<typeof aqSchema>['current'];
export type Weather={forecast:Forecast;air:Air|null;fetchedAt:string};
