// @vitest-environment jsdom
import React from 'react';import {render,screen,fireEvent,cleanup} from '@testing-library/react';import {describe,it,expect,afterEach} from 'vitest';import {Button} from '@/components/ui/button';
afterEach(cleanup);
describe('UI controls',()=>{it('renders an accessible button and triggers its action',()=>{let clicked=false;render(<Button aria-label="Search city" onClick={()=>clicked=true}>Search</Button>);fireEvent.click(screen.getByRole('button',{name:'Search city'}));expect(clicked).toBe(true)});it('renders disabled loading state',()=>{render(<Button disabled>Loading</Button>);expect((screen.getByRole('button',{name:'Loading'}) as HTMLButtonElement).disabled).toBe(true)})});
