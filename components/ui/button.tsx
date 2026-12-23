import * as React from 'react';
import {clsx} from 'clsx';import {twMerge} from 'tailwind-merge';
export const Button=React.forwardRef<HTMLButtonElement,React.ButtonHTMLAttributes<HTMLButtonElement>>(({className,...props},ref)=><button ref={ref} className={twMerge(clsx('inline-flex items-center justify-center gap-2 rounded-full font-medium transition-colors focus-visible:outline focus-visible:outline-2 disabled:opacity-50',className))} {...props}/>);
Button.displayName='Button';
