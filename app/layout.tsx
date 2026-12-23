import type { Metadata } from 'next';
import './globals.css';
export const metadata:Metadata={title:'SkyCast — Weather forecast',authors:[{name:'Mohan'}],creator:'Mohan',description:'Live local weather, atmospheric photography and a clear forecast.'};
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="en"><body>{children}</body></html>}
