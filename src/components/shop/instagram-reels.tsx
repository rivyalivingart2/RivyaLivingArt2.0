import {JourneyText} from './journey-language';
import {instagramReels,reelUrl} from '@/lib/instagram-reels';
import {socialProfiles} from '@/lib/contact';
import s from './instagram-reels.module.css';

/** Real work from the atelier's own Instagram. Frames load only when they come near the screen. */
export function InstagramReels({limit=instagramReels.length}:{limit?:number}){
 return <section className={s.section} aria-labelledby="instagram-reels-heading" data-instagram-reels>
  <header className={s.heading}><div><p className={s.eyebrow}><JourneyText text="From the workshop"/></p><h2 id="instagram-reels-heading"><JourneyText text="See it being made."/></h2><p><JourneyText text="Real pieces and real hands, straight from our Instagram."/></p></div>
   <a href={socialProfiles.instagram} target="_blank" rel="noopener noreferrer"><JourneyText text="Follow @resinriva"/> ↗</a></header>
  <ul className={s.reels} tabIndex={0} aria-labelledby="instagram-reels-heading">{instagramReels.slice(0,limit).map(reel=><li key={reel.code}>
   <iframe className={s.frame} src={reelUrl(reel.code)+'embed/'} title={'Instagram reel: '+reel.title} loading="lazy" allow="encrypted-media; picture-in-picture; fullscreen" referrerPolicy="strict-origin-when-cross-origin"/>
   <a href={reelUrl(reel.code)} target="_blank" rel="noopener noreferrer">{reel.title} ↗</a>
  </li>)}</ul>
 </section>;
}
