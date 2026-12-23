// @vitest-environment jsdom
import React from 'react';
import {render,screen,fireEvent,cleanup} from '@testing-library/react';
import {describe,it,expect,vi,afterEach} from 'vitest';
import RainfallLab from '@/components/rainfall-lab';
afterEach(()=>{cleanup();vi.unstubAllGlobals()});
describe('Rainfall Lab',()=>{it('allows textbook validation and a new manual query, independently of weather availability',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>new Response(JSON.stringify({error:'Unavailable'}),{status:503})));
 render(<RainfallLab place={{id:1,name:'Hyderabad',latitude:17.385,longitude:78.4867}} />);
 fireEvent.click(screen.getByRole('button',{name:'Textbook lab'}));
 expect(screen.getByText('29.5 mm')).toBeTruthy();
 fireEvent.change(screen.getByRole('spinbutton',{name:'Humidity (%)'}),{target:{value:'80'}});
 fireEvent.click(screen.getByRole('button',{name:'Calculate prediction'}));
 expect(screen.getByText('32.0 mm')).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'CO1–CO6 Math Lab'}));
 fireEvent.click(screen.getByRole('button',{name:'CO2'}));
 expect(screen.getByText(/95.8%/)).toBeTruthy();
 fireEvent.click(screen.getByRole('button',{name:'Model evaluation'}));
 expect(screen.getByText('0.996')).toBeTruthy();
})});
