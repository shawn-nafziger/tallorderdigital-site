// Flesch-Kincaid grade with a simple syllable heuristic (same code runs in the browser audit).
// Usage: node tools/fk.js story-text.txt [...]  → grade, words per sentence, sentences over 30 words.
// Feed it the story text only: headline, dek, headings, paragraphs, chart titles (no method note, tables, sources, footer).
function syl(w){w=w.toLowerCase().replace(/[^a-z]/g,'');if(!w)return 0;if(w.length<=3)return 1;
 w=w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/,'').replace(/^y/,'');const m=w.match(/[aeiouy]{1,2}/g);return m?m.length:1;}
function fk(t){const sents=t.split(/(?<=[.!?])\s+|\n+/).map(s=>s.trim()).filter(s=>/[a-z]/i.test(s));
 const words=t.match(/[A-Za-z][A-Za-z'’-]*|\d[\d.,%]*/g)||[];let sy=0;for(const w of words)sy+=/^\d/.test(w)?2:syl(w);
 const W=words.length,S=sents.length;return {grade:+(0.39*W/S+11.8*sy/W-15.59).toFixed(1),wps:+(W/S).toFixed(1),words:W,sents:S,long:sents.filter(s=>(s.match(/\S+/g)||[]).length>30).length};}
if(typeof module!=='undefined'){module.exports={fk};const fs=require('fs');for(const f of process.argv.slice(2))console.log(f,JSON.stringify(fk(fs.readFileSync(f,'utf8'))));}
