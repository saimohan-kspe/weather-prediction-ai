'use client';
export default function ErrorPage({reset}:{error:Error;reset:()=>void}){return <main className="fatal"><h1>Unable to load SkyCast</h1><p>Try reloading the dashboard.</p><button onClick={reset}>Try again</button></main>}
