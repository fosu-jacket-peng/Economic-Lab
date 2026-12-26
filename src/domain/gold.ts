import monthly from '../content/goldMonthly.json';
import type { Factor } from '../content/gold';

export const observations = monthly.map(row=>({
  ...row, spread:row.real===null ? null : Math.round((row.nominal-row.real)*100)/100,
}));
export const months = observations.map(row=>row.month);
export type Instrument = Factor | 'gold';

// Rate differences are in basis points. Prices and the currency index use percentage changes.
export function change(key:Instrument, from:number, to:number) {
  const start=observations[from]?.[key];
  const end=observations[to]?.[key];
  if(start==null || end==null) return null;
  return key==='gold'||key==='dollar' ? (end/start-1)*100 : (end-start)*100;
}

export function correlation(key:Factor, start:number, end:number, lead:number) {
  const pairs:{gold:number;factor:number}[]=[];
  for(let month=start+1+lead;month<=end;month++){
    const gold=change('gold',month-1,month);
    const factor=change(key,month-lead-1,month-lead);
    if(gold!==null && factor!==null) pairs.push({gold,factor});
  }
  const count=pairs.length;
  if(count<12) return {count,value:null};
  const avgGold=pairs.reduce((sum,p)=>sum+p.gold,0)/count;
  const avgFactor=pairs.reduce((sum,p)=>sum+p.factor,0)/count;
  let covariance=0, goldSquares=0, factorSquares=0;
  for(const pair of pairs) {
    const x=pair.gold-avgGold, y=pair.factor-avgFactor;
    covariance+=x*y;
    goldSquares+=x*x;
    factorSquares+=y*y;
  }
  const denominator=Math.sqrt(goldSquares*factorSquares);
  return {count,value:denominator ? covariance/denominator : null};
}
