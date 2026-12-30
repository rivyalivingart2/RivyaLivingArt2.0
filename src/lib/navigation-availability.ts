import type {NavigationSettings,NavItem} from './site-settings-model';
export type PublicDestination={route:string;anchors:string[]};
const structural=new Set(['/','/creations','/collectible-design','/memory-art','/personal-art','/search','/commission','/commission/customize','/journal','/portfolio','/saved-pieces','/preserve','/personalize']);
const aliases:Record<string,string>={'/materials':'/materials-care','/care':'/materials-care'};
/** Visibility is derived from current publication, without rewriting the owner's navigation settings. */
export function destinationAvailable(href:string,documents:PublicDestination[],productRoutes:string[]){
 if(!href.startsWith('/'))return /^(https:\/\/|mailto:|tel:)/i.test(href);
 if(href.startsWith('//'))return false;
 const [url,anchor]=href.split('#'),path=url.split('?')[0],canonical=aliases[path]||path;
 const document=documents.find(d=>d.route===canonical);
 if(anchor)return !!document?.anchors.includes(anchor);
 if(structural.has(canonical))return true;
 return !!document||productRoutes.includes(canonical)||productRoutes.some(route=>canonical===route+'/customize');
}
const creationsItem=(id:string):NavItem=>({id,label:{en:'Creations'},href:'/creations',visible:true,newTab:false});
/** Creations lead the menus unless the owner has already placed them in Studio. */
function leadWithCreations(navigation:NavigationSettings):NavigationSettings{
 const lead=(items:NavItem[],id:string)=>items.some(item=>item.href.split(/[?#]/)[0]==='/creations')?items:[creationsItem(id),...items];
 return {...navigation,header:lead(navigation.header,'header-creations'),footerExplore:lead(navigation.footerExplore,'footer-creations')};
}
export function availableNavigation(settings:NavigationSettings,documents:PublicDestination[],productRoutes:string[]):NavigationSettings{
 const navigation=leadWithCreations(settings);
 return Object.fromEntries(Object.entries(navigation).map(([key,items])=>[key,items.filter(item=>item.visible&&destinationAvailable(item.href,documents,productRoutes))])) as NavigationSettings;
}
