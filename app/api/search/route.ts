import {NextRequest,NextResponse} from 'next/server';
import {z} from 'zod';
import {searchSchema} from '@/lib/schema';
import {rateLimit,fetchValidated,invalid,upstreamError} from '@/lib/server';
export async function GET(req:NextRequest){
 const limited=rateLimit(req,'search',60);if(limited)return limited;
 const q=z.string().trim().min(2).max(80).safeParse(req.nextUrl.searchParams.get('q'));
 if(!q.success)return invalid('Enter a city name (2–80 characters).');
 const u=new URL('https://geocoding-api.open-meteo.com/v1/search');u.search=new URLSearchParams({name:q.data,count:'10',language:'en',format:'json'}).toString();
 try{const data=await fetchValidated(u,searchSchema,3600);return NextResponse.json({results:data.results??[]})}catch(error){return upstreamError(error)}
}
