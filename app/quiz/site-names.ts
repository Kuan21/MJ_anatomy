import {useEffect} from 'react';
import {fetchModelBuffer} from '../model-download';
import {registerSiteNames} from './naming';

/**
 * Every English name of the site, for the spelling tolerance: a slip is credited only when no other real structure (of any region) is as close to the answer as the correct name.
 * The names come from the two small files the main page already uses for its search (atlas concepts, and the organ-detail / nerve extras); they are fetched once, in the background.
 * Until they arrive the judge still compares with the synonym tables and the structures of the open question bank.
 */
let started = false;
export function loadSiteNames() {
  if (started || typeof window === 'undefined') return;
  started = true;
  const base = import.meta.env.BASE_URL, signal = new AbortController().signal, read = async (file: string) => JSON.parse(new TextDecoder().decode(await fetchModelBuffer(`${base}models/${file}`, 0, true, signal))) as {e?: string; n?: string}[];
  void Promise.allSettled([read('search-names.json.gz'), read('search-extras.json.gz')]).then(results => {
    const names: string[] = [];
    for (const r of results) if (r.status === 'fulfilled') for (const x of r.value) {if (x.e) names.push(x.e); if (x.n) names.push(x.n);}
    if (names.length) registerSiteNames(names);
  });
}
export function useSiteNames() {useEffect(loadSiteNames, []);}
