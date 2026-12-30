import type {OwnerCreation} from './owner-creation-model';

/** Homepage order: pieces also shown on @resinriva first, then one strong example of each kind. */
export const homeCreations=[6,16,61,30,113,125,100,131,44,57,163,169] as const;
/** One example of each kind that belongs on a collection page, different from the homepage set. */
export const collectionCreations:Readonly<Record<string,readonly number[]>>={
 '/memory-art':[8,128,118,120,4,63],
 '/personal-art':[20,22,98,157,134,81],
};
export const creationHref=(index:number)=>'/creations?image='+String(index).padStart(3,'0');
export const creationTypeHref=(type:string)=>'/creations?type='+encodeURIComponent(type);
export function creationTypes(images:readonly OwnerCreation[]){
 const counts=new Map<string,number>();
 for(const {category} of images)counts.set(category,(counts.get(category)||0)+1);
 return [...counts].map(([name,count])=>({name,count})).sort((a,b)=>b.count-a.count||a.name.localeCompare(b.name,'en'));
}
export function creationsForCollection(images:readonly OwnerCreation[],route:string){
 return (collectionCreations[route]||[]).flatMap(index=>images.filter(image=>image.index===index));
}
