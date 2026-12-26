export function stockPrice(eps:number, multiple:number) {
  return eps * multiple;
}

export function bondPrice(face:number, coupon:number, rate:number, years:number) {
  const cashflows = Array.from({length:years},(_,index)=>
    face * coupon + (index === years - 1 ? face : 0));
  return cashflows.reduce((price,cashflow,index)=>price + cashflow / (1 + rate) ** (index + 1),0);
}

export function purchasingPower(amount:number, inflation:number, years:number, growth=0) {
  return amount * ((1 + growth) / (1 + inflation)) ** years;
}

export function percentChange(value:number, baseline:number) {
  return (value / baseline - 1) * 100;
}
