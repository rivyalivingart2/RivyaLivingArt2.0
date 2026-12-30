import {publishedOrders} from '@/lib/editorial-order-store';
import {Suspense} from 'react';
import {notFound} from 'next/navigation';
import {ReadingLoading} from '@/components/shop/reading-loading';
import {requirePublicPreview} from '@/lib/public-preview';
import {ShopShell} from '@/components/shop/shop-shell';
import {EditorialArchive} from '@/components/shop/editorial-archive';
import {publishedContent} from '@/lib/published-content';
import {publicLocale} from '@/lib/site-settings';
import {publicEntry} from '@/lib/landing-dependencies';
import {routeMetadata} from '@/lib/site-metadata';
import s from '@/components/shop/migration-public.module.css';
export function generateMetadata(){return routeMetadata('/testimonials');}
async function Stories(){const entries=(await publishedContent(await publicLocale(),undefined,'/testimonials')).filter(d=>d.editorial?.kind==='testimonial').map(d=>({...publicEntry(d),sections:[],image:undefined}));return <ShopShell publicDesign><header data-public-part="intro" className={s.intro}><p>Words & perspectives</p><h1>Thoughts on a piece.</h1><p>Feedback from our customers, published with their permission.</p></header><EditorialArchive orders={await publishedOrders()} entries={entries} label="Testimonials"/></ShopShell>;}
export default async function Page(){
 await requirePublicPreview();
 // Decide before streaming so an empty page returns a real 404.
 if(!(await publishedContent('en',undefined,'')).some(d=>d.editorial?.kind==='testimonial'))notFound();
 return <Suspense fallback={<ReadingLoading/>}><Stories/></Suspense>;}
