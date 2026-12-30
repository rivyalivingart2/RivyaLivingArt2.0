import {Suspense} from 'react';
import {redirect} from 'next/navigation';
import {ReadingLoading} from '@/components/shop/reading-loading';
import {PortfolioIndex,hasPublicProjects} from '@/components/shop/portfolio-index';
import {routeMetadata} from '@/lib/site-metadata';
import {ShopShell} from '@/components/shop/shop-shell';
import {requirePublicPreview} from '@/lib/public-preview';
export function generateMetadata(){return routeMetadata('/portfolio');}
export default async function Page(){await requirePublicPreview();
 // Until a real project is approved, the creations gallery is the portfolio.
 if(!await hasPublicProjects())redirect('/creations');
 return <Suspense fallback={<ReadingLoading/>}><ShopShell publicDesign><PortfolioIndex/></ShopShell></Suspense>;}
