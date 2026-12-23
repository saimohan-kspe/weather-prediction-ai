'use client';
import {motion,useReducedMotion} from 'framer-motion';
import {Info,type LucideIcon} from 'lucide-react';
type DockItem={id:string;label:string;icon:LucideIcon;badge?:number};
export function GlassDock({items,active,onSelect}:{items:DockItem[];active:string;onSelect:(id:string)=>void}){
 const reduced=useReducedMotion();
 const all:DockItem[]=[...items,{id:'about',label:'About SkyCast',icon:Info}];
 return <aside className="sidebar glass liquid-dock" aria-label="SkyCast sidebar">
  <button className="dock-logo" onClick={()=>onSelect('dashboard')} aria-label="SkyCast home">
   <svg viewBox="0 0 40 40" fill="none" width="35" height="35" aria-hidden><rect x="1" y="1" width="38" height="38" rx="12" stroke="currentColor" opacity=".8"/>{[10,15,20,25,30].map(y=><path key={y} d={'M7 '+y+' Q13 '+(y-5)+' 20 '+y+' T33 '+y} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"/>)}</svg>
  </button><span className="dock-divider"/>
  <nav className="dock-navigation" aria-label="Weather navigation">
   {all.map(({id,label,icon:Icon,badge})=><motion.button key={id} className={'dock-item '+(active===id?'active':'')} aria-label={label} aria-current={active===id?'page':undefined} onClick={()=>onSelect(id)} whileHover={reduced?undefined:{scale:1.11}} whileTap={reduced?undefined:{scale:.91}}>
    {active===id&&<motion.span layoutId="skycast-dock-lens" className="dock-lens" transition={reduced?{duration:0}:{type:'spring',stiffness:420,damping:32}}/>}
    <Icon className="dock-icon" size={22} strokeWidth={1.8} aria-hidden/>
    {badge!==undefined&&badge>0&&<span className="dock-badge" aria-label={badge+' saved'}>{badge}</span>}
    <span className="dock-tooltip" aria-hidden>{label}</span>
   </motion.button>)}
  </nav><span className="dock-bottom-light" aria-hidden/>
 </aside>
}
