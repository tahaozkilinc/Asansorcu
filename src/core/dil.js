// Dil: kaynak metin Turkcedir, Ingilizcesi en.js'te ayni metnin karsisinda durur.
import { EN } from './en.js';
let lang = 'tr';
export const sistemDili = () => /^tr/i.test(globalThis.__lang || globalThis.navigator?.language || 'tr') ? 'tr' : 'en';
export const setLang = l => { lang = l || sistemDili(); if (globalThis.document) document.documentElement.lang = lang; return lang; };
export const getLang = () => lang;
export const T = s => (lang === 'en' && EN[s]) || s;
export const ondalik = (n, d = 1) => lang === 'en' ? n.toFixed(d) : n.toFixed(d).replace('.', ',');
export const vardiyaAdi = n => lang === 'en' ? 'Shift ' + n : n + '. Vardiya';
