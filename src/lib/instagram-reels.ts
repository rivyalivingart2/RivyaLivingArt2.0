/** Public reels chosen from the owner's @resinriva profile. Reels that show customers'
 * faces or names stay out until those customers agree to appear on the website. */
export type InstagramReel={code:string;title:string};
export const instagramReels:readonly InstagramReel[]=[
 {code:'DfQ59pSBMHw',title:'New pooja thali and candle collection'},
 {code:'DbXvI0It-4d',title:'Resin pooja platter'},
 {code:'De4HTV2BVwn',title:'Resin candle holders for Diwali'},
 {code:'DVOLR2cjUxn',title:'Setting dried flowers in resin'},
 {code:'DV-FrsIiGtS',title:'Inside the workshop'},
 {code:'DVV9zKtjc5i',title:'Finishing a custom frame'},
];
export const reelUrl=(code:string)=>'https://www.instagram.com/reel/'+code+'/';
