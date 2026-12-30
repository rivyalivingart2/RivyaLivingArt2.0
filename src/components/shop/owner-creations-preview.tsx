'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import type {OwnerCreation} from '@/lib/owner-creation-model';
import {creationHref,creationTypeHref} from '@/lib/creation-highlights';
import {CreationWhatsApp} from './legacy-product-actions';
import {useVisualEffectsPaused} from '../design-foundation/cinematic-preference';
import {Dialog} from './dialog';
import s from './owner-creations.module.css';
export function OwnerCreationsPreview({images,lightbox=false,total,types=[],title,intro}:{images:OwnerCreation[];lightbox?:boolean;total?:number;types?:{name:string;count:number}[];title?:string;intro?:string}){
 const section=useRef<HTMLElement>(null);
 const revealed=useRef(new WeakSet<Element>());
 const paused=useVisualEffectsPaused();
 const [pressedImage,setPressedImage]=useState<number|null>(null);
 const [activeIndex,setActiveIndex]=useState<number|null>(null);
 const touchStart=useRef<{x:number;y:number}|null>(null);
 const clearPress=()=>setPressedImage(null);
 useEffect(()=>{
  const root=section.current;
  if(!root||paused||!('IntersectionObserver' in window)||typeof root.animate!=='function')return;

  const motion=window.matchMedia('(prefers-reduced-motion: no-preference)');
  const active=new Set<Animation>();
  const seen=revealed.current;
  const observer=new IntersectionObserver(entries=>{
   if(!motion.matches)return;
   for(const {isIntersecting,target} of entries){
    if(!isIntersecting||seen.has(target))continue;
    observer.unobserve(target);
    seen.add(target);
    if(target.contains(document.activeElement))continue;
    const animation=target.animate(
     [{opacity:.65,transform:'translateY(14px)'},{opacity:1,transform:'translateY(0)'}],
     {duration:520,easing:'cubic-bezier(.22,1,.36,1)'},
    );
    active.add(animation);
    animation.onfinish=()=>{active.delete(animation);};
   }
  },{rootMargin:'0px 0px -24px',threshold:0.08});
  const update=()=>{
   observer.disconnect();
   for(const animation of active)animation.cancel();
   active.clear();
   if(!motion.matches)return;
   for(const target of root.querySelectorAll('[data-creations-reveal]')){
    if(!seen.has(target))observer.observe(target);
   }
  };
  update();
  motion.addEventListener('change',update);
  return()=>{
   motion.removeEventListener('change',update);
   observer.disconnect();
   for(const animation of active)animation.cancel();
  };
 },[images,paused]);

 if(!images.length)return null;
 const current=activeIndex===null?undefined:images[activeIndex];
 const move=(direction:number)=>setActiveIndex(index=>index===null?null:(index+direction+images.length)%images.length);
 const close=()=>{touchStart.current=null;setActiveIndex(null);};
 return <section ref={section} className={s.section} data-owner-creations="featured" aria-labelledby="owner-creations-heading"><header className={s.heading} data-creations-reveal><div><p className={s.eyebrow}>Rivya / Creations</p><h2 id="owner-creations-heading">{title||<>Personal stories.<br/>Artful forms.</>}</h2><p>{intro||'Photo keepsakes, preserved flowers, clocks, nameplates and gifts, each made around a name, a date or a memory.'}</p></div><Link href="/creations">{total?`Explore all ${total} creations`:'Explore all creations'} →</Link></header>{types.length>0&&<nav className={s.types} aria-label="Creation types">{types.map(type=><Link key={type.name} href={creationTypeHref(type.name)}>{type.name} <span>{type.count}</span></Link>)}</nav>}<div className={s.grid}>{images.map((image,index)=><figure className={s.card} key={image.index} data-creations-reveal><Link href={creationHref(image.index)} aria-label={(lightbox?'Enlarge ':'View ')+image.category+' image '+image.index}
 aria-haspopup={lightbox?'dialog':undefined}
 onClick={event=>{
  if(!lightbox||event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();
  event.currentTarget.focus({preventScroll:true});
  setActiveIndex(index);
 }}
 data-touch-pressed={pressedImage===image.index||undefined}
 onPointerDown={event=>{if(event.pointerType==='touch')setPressedImage(image.index);}}
 onPointerUp={clearPress} onPointerCancel={clearPress} onLostPointerCapture={clearPress}>
 {/* Use the approved exact-size WebP variants without re-encoding them. */}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img className={s.image} src={image.image} srcSet={`${image.small} 640w, ${image.image} 960w, ${image.large} 1600w`} sizes="(max-width:900px) 44vw, (max-width:1480px) 29vw, 424px" width={1600} height={2000} loading="lazy" decoding="async" alt={image.category+' · AI-enhanced presentation '+String(image.index).padStart(3,'0')}/></Link><figcaption className={s.caption}><strong>{image.category}</strong><small>Image {String(image.index).padStart(3,'0')} · AI-enhanced presentation</small></figcaption></figure>)}</div>
 {lightbox&&<Dialog open={!!current} title="Creations" closeLabel="Close image" className={s.lightbox} onClose={close} onKeyDown={event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
  if(event.key==='ArrowLeft'||event.key==='ArrowRight'){
   event.preventDefault();
   move(event.key==='ArrowLeft'?-1:1);
  }
 }}>{current&&activeIndex!==null&&<div className={s.lightboxContent}>
  <button type="button" className={s.lightboxPrevious} aria-label="Previous image" onClick={()=>move(-1)}>←</button>
  <div className={s.lightboxImage} onTouchStart={event=>{
   const touch=event.touches[0];
   touchStart.current=event.touches.length===1?{x:touch.clientX,y:touch.clientY}:null;
  }} onTouchCancel={()=>{touchStart.current=null;}} onTouchEnd={event=>{
   const start=touchStart.current;
   touchStart.current=null;
   const touch=event.changedTouches[0];
   if(!start||!touch||event.touches.length)return;
   const dx=touch.clientX-start.x,dy=touch.clientY-start.y;
   if(Math.abs(dx)>=48&&Math.abs(dx)>1.5*Math.abs(dy))move(dx<0?1:-1);
  }}>
   {/* eslint-disable-next-line @next/next/no-img-element */}
   <img src={current.large} width={1600} height={2000} draggable={false} alt={current.category+' · AI-enhanced presentation '+String(current.index).padStart(3,'0')}/>
  </div>
  <button type="button" className={s.lightboxNext} aria-label="Next image" onClick={()=>move(1)}>→</button>
  <p className={s.lightboxCaption} role="status">{activeIndex+1} / {images.length} <span>· {current.category}</span></p>
  <div className={s.lightboxAsk}><CreationWhatsApp category={current.category} index={current.index}/></div>
 </div>}</Dialog>}
 </section>;
}
