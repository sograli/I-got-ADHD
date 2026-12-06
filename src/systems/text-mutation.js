const radicals=Array.from('氵扌亻忄艹宀讠纟犭衤冫辶彳阝廴礻钅灬刂攵');
export function platformText(text,topology,loop,level){
 const source=Array.from(text.replace(/[\s，。！？「」、“”]/g,''));
 const offset=loop%source.length;
 const letters=source.slice(offset).concat(source.slice(0,offset));
 let seed=(loop+1)*9781;
 if(level>.12)for(let i=letters.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const j=seed%(i+1);[letters[i],letters[j]]=[letters[j],letters[i]];
 }
 let index=0;
 return topology.map(row=>row.map(c=>{
  if(c==='，')return c;
  const n=index++,ch=letters[n%letters.length];
  return level>.36&&((n*17)%100)/100<(level-.36)*2.2?radicals[(ch.charCodeAt(0)+n)%radicals.length]:ch;
 }));
}
