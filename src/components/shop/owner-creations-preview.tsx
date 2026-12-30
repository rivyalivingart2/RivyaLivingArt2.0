'use client';

import Link from 'next/link';
import {useEffect,useRef,useState} from 'react';
import type {OwnerCreation} from '@/lib/owner-creation-model';
import {useVisualEffectsPaused} from '../design-foundation/cinematic-preference';
import s from './owner-creations.module.css';
export function OwnerCreationsPreview({images}:{images:OwnerCreation[]}){
 const section=useRef<HTMLElement>(null);
 const revealed=useRef(new WeakSet<Element>());
 const paused=useVisualEffectsPaused();
 const [pressedImage,setPressedImage]=useState<number|null>(null);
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
 return <section ref={section} className={s.section} data-owner-creations="featured" aria-labelledby="owner-creations-heading"><header className={s.heading} data-creations-reveal><div><p className={s.eyebrow}>Rivya / Creations</p><h2 id="owner-creations-heading">Personal stories.<br/>Artful forms.</h2><p>Explore keepsakes, clocks, floral art and thoughtful gifts in Rivya’s ocean and champagne colours.</p></div><Link href="/creations">Explore all 169 images →</Link></header><div className={s.grid}>{images.map(image=><figure className={s.card} key={image.index} data-creations-reveal><Link href={'/creations?image='+String(image.index).padStart(3,'0')} aria-label={'View '+image.category+' image '+image.index}
 data-touch-pressed={pressedImage===image.index||undefined}
 onPointerDown={event=>{if(event.pointerType==='touch')setPressedImage(image.index);}}
 onPointerUp={clearPress} onPointerCancel={clearPress} onLostPointerCapture={clearPress}>
 {/* Use the approved exact-size WebP variants without re-encoding them. */}
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img className={s.image} src={image.image} srcSet={`${image.small} 640w, ${image.image} 960w, ${image.large} 1600w`} sizes="(max-width:900px) 44vw, (max-width:1480px) 29vw, 424px" width={1600} height={2000} loading="lazy" decoding="async" alt={image.category+' · AI-enhanced presentation '+String(image.index).padStart(3,'0')}/></Link><figcaption className={s.caption}><strong>{image.category}</strong><small>Image {String(image.index).padStart(3,'0')} · AI-enhanced presentation</small></figcaption></figure>)}</div></section>;
}
