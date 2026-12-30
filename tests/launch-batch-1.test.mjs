import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {isSampleRecord} from '../src/lib/editorial-record-model.ts';
import {availableNavigation} from '../src/lib/navigation-availability.ts';
import {defaultNavigation, describeHrefProblem} from '../src/lib/site-settings-model.ts';
import {collectionCreations, creationTypes, creationsForCollection, homeCreations} from '../src/lib/creation-highlights.ts';
import {instagramReels, reelUrl} from '../src/lib/instagram-reels.ts';
import {isIndexablePublicPath} from '../src/lib/public-indexing.ts';

const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');

test('concept studies and fictional samples are never public; genuine records and pages are', () => {
  for (const classification of ['concept', 'fictional']) assert.equal(isSampleRecord({editorial: {classification}}), true);
  for (const classification of ['genuine', 'guidance']) assert.equal(isSampleRecord({editorial: {classification}}), false);
  assert.equal(isSampleRecord({}), false);
});

test('every public content reader applies the sample rule', async () => {
  for (const file of ['src/lib/published-content.ts', 'src/lib/page-dependencies.ts', 'src/lib/landing-dependencies.ts'])
    assert.match(await read(file), /isSampleRecord\(/, file);
});

test('creations lead both menus once, and an owner-placed link is respected', () => {
  const routes = ['/our-story', '/process', '/journal', '/contact', '/faq'].map(route => ({route, anchors: []}));
  const shown = availableNavigation(defaultNavigation, routes, []);
  assert.equal(shown.header[0].href, '/creations');
  assert.equal(shown.footerExplore[0].href, '/creations');
  const placed = {...defaultNavigation, header: [...defaultNavigation.header, {id: 'mine', label: {en: 'Our work'}, href: '/creations', visible: true, newTab: false}]};
  const header = availableNavigation(placed, routes, []).header;
  assert.deepEqual(header.filter(item => item.href === '/creations').map(item => item.id), ['mine']);
  const hidden = {...placed, header: placed.header.map(item => item.id === 'mine' ? {...item, visible: false} : item)};
  assert.ok(!availableNavigation(hidden, routes, []).header.some(item => item.href === '/creations'));
  assert.equal(describeHrefProblem('/creations'), null);
});

test('highlighted creations exist, are not held back and do not repeat across pages', async () => {
  const held = JSON.parse(await read('src/lib/held-creations.json')).held;
  const images = JSON.parse(await read('src/lib/selected-creations-public.json')).images;
  const picks = [...homeCreations, ...Object.values(collectionCreations).flat()];
  assert.equal(new Set(picks).size, picks.length);
  for (const index of picks) {
    assert.ok(images.some(image => image.index === index), String(index));
    assert.ok(!Object.hasOwn(held, index), String(index));
  }
  for (const index of Object.keys(held)) assert.ok(images.some(image => String(image.index) === index), index);
  assert.equal(creationsForCollection(images, '/memory-art').length, 6);
  assert.deepEqual(creationsForCollection(images, '/collectible-design'), []);
  assert.equal(creationTypes(images).reduce((total, type) => total + type.count, 0), images.length);
});

test('creations can be indexed and robots.txt follows the live setting', async () => {
  assert.equal(isIndexablePublicPath('/creations'), true);
  assert.match(await read('src/app/robots.ts'), /dynamic='force-dynamic'/);
  assert.match(await read('src/app/sitemap.ts'), /'\/creations'/);
  assert.doesNotMatch(await read('src/app/creations/page.tsx'), /index:\s*false/);
});

test('Instagram reels use fixed public addresses', () => {
  assert.equal(new Set(instagramReels.map(reel => reel.code)).size, instagramReels.length);
  for (const reel of instagramReels) assert.match(reelUrl(reel.code), /^https:\/\/www\.instagram\.com\/reel\/[A-Za-z0-9_-]{11}\/$/);
});
