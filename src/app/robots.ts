import type { MetadataRoute } from "next";
import {indexingEnabled,siteOrigin} from '@/lib/site-metadata';

// Read the setting on every request; a build-time copy could keep blocking search after launch.
export const dynamic='force-dynamic';
// Indexing preference, not access control. Keep entire prelaunch app out of search.
export default function robots(): MetadataRoute.Robots {
  return indexingEnabled()?{rules:{userAgent:'*',allow:'/',disallow:['/studio','/api/','/inquiry/','/preview/','/search','/saved-pieces','/pieces/*/customize','/commission/customize','/personalize','/preserve']},sitemap:siteOrigin+'/sitemap.xml'}:{ rules: { userAgent: "*", disallow: "/" } };
}
