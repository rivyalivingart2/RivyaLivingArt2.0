import 'server-only';
import type {Metadata} from 'next';
import {publishedPage,publishedContent} from './published-content';
import {publishedProducts} from './shop-catalogue';
import {isPublicWebsiteAvailable,isProductionWebsite} from './public-website';
import {approvedProjects} from './project-model';
import {findConcept} from './catalogue';
import {isIndexablePublicPath,publishedShareImage} from './public-indexing';
// The existing production host redirects apex to www; metadata must name the final host.
export const siteOrigin='https://www.rivyalivingart.com';
export function indexingEnabled(){return process.env.SITE_INDEXABLE==='true'&&isProductionWebsite(process.env)&&isPublicWebsiteAvailable(process.env);}
const staticPages:Record<string,[string,string]>={
 '/':['Art for the way you live','Discover resin furniture, memory art and personal gifts. Choose a piece, share your brief and continue with RivyaLivingArt.'],
 '/collectible-design':['Furniture & spatial art','Explore resin furniture and sculptural objects, then discuss proportions, materials and your space with the atelier.'],
 '/memory-art':['Memory art','Explore forms for flowers and personal keepsakes. Share their story and condition to begin a preservation conversation.'],
 '/personal-art':['Personal art & gifts','Discover personal resin gifts with room for your colour direction, message and occasion.'],
 '/commission':['Begin your piece','Choose a starting design and share a product-specific brief with RivyaLivingArt.'],
 '/journal':['The journal','Original notes on spaces, materials and preparing a thoughtful commission.'],
 '/search':['Find your piece','Search the published RivyaLivingArt collection.'],
 '/creations':['Resin keepsakes, clocks, nameplates & gifts','Browse resin photo keepsakes, preserved wedding flowers, clocks, nameplates, pooja thalis and gifts. Customised in Surat, India. Ask on WhatsApp.'],
 '/portfolio':['Projects in context','Explore approved RivyaLivingArt project stories when their details and photographs are available.'],
 '/testimonials':['Words & perspectives','Feedback from RivyaLivingArt customers, published with their permission.']
};
export async function routeMetadata(route:string):Promise<Metadata>{
 if(!isPublicWebsiteAvailable(process.env))return {title:'Unavailable',robots:{index:false,follow:false}};
 let [title,description]=staticPages[route]||['',''];let image='/brand/rivyalivingart-logo-horizontal-transparent.png',imageAlt='RivyaLivingArt';
 if(route.startsWith('/pieces/')){
  const slug=route.slice('/pieces/'.length),products=await publishedProducts();
  const p=products.find(p=>p.slug===slug)||products.find(p=>p.id===findConcept(slug)?.id);
  if(p){route='/pieces/'+p.slug;title=p.name;description=p.story.slice(0,170);image=p.scene||p.image;imageAlt=p.sceneAlt||p.imageAlt||p.name;}
 }else if(route.startsWith('/portfolio/')){
  const document=await publishedPage(route);
  if(document?.editorial?.kind==='portfolio'){title=document.title;description=document.description;const share=publishedShareImage(document);if(share){image=share.path;imageAlt=share.alt;}}
  const p=approvedProjects.find(p=>'/portfolio/'+p.slug===route&&p.approvalRecord);
  if(p){title=p.title;description=p.description;image=p.image;imageAlt=p.imageAlt;}
 }else {const d=await publishedPage(route);if(d){title=d.title;description=d.description;const share=publishedShareImage(d);if(share){image=share.path;imageAlt=share.alt;}}}
 if(!title)return {title:'Page unavailable',robots:{index:false,follow:false}};
 const index=indexingEnabled()&&isIndexablePublicPath(route)&&(route!=='/portfolio'||approvedProjects.some(p=>!!p.approvalRecord)||(await publishedContent('en',undefined,'')).some(p=>p.editorial?.kind==='portfolio'));
 return {title,description,alternates:{canonical:siteOrigin+route},robots:{index,follow:index},openGraph:{type:route.startsWith('/journal/')?'article':'website',title,description,url:siteOrigin+route,siteName:'RivyaLivingArt',images:[{url:siteOrigin+image,alt:imageAlt}]},twitter:{card:'summary_large_image',title,description,images:[{url:siteOrigin+image,alt:imageAlt}]}};
}
