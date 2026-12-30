import {notFound} from 'next/navigation';
import {requirePublicPreview} from '@/lib/public-preview';
import {ownerCreations} from '@/lib/owner-creations';
import {ShopShell} from '@/components/shop/shop-shell';
import {OwnerCreationsGallery} from '@/components/shop/owner-creations-gallery';
import {InstagramReels} from '@/components/shop/instagram-reels';
import {CreationsStructuredData} from '@/components/shop/structured-data';
import {routeMetadata} from '@/lib/site-metadata';
import s from '@/components/shop/migration-public.module.css';
export function generateMetadata(){return routeMetadata('/creations');}
export default async function Creations({searchParams}:{searchParams:Promise<{image?:string;type?:string}>}){
 await requirePublicPreview();const {images}=await ownerCreations();if(!images.length)notFound();
 const params=await searchParams,initialImage=typeof params.image==='string'&&/^\d{3}$/.test(params.image)?params.image:'';
 const initialType=images.some(image=>image.category===params.type)?params.type!:'';
 return <ShopShell publicDesign><CreationsStructuredData images={images.slice(0,24)}/><header className={s.intro+' '+s.introCompact}><p>Rivya / Creations</p><h1>Made personal. Presented beautifully.</h1><p>Photo keepsakes, preserved wedding flowers, clocks, nameplates and gifts. Choose one you like and ask us on WhatsApp to make yours.</p><p>AI-enhanced presentations. Personalisation and fine details shown are illustrative.</p></header><OwnerCreationsGallery key={initialImage+initialType} images={images} initialImage={initialImage} initialType={initialType}/><InstagramReels/></ShopShell>;
}
