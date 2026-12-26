import type { Accounts, Report } from '../content/reports';

export function metrics(row:Accounts){
  return {
    revenue:row.revenue,
    gross:row.gross,
    margin:100*row.gross/row.revenue,
    research:row.research,
    net:row.net,
    profitMargin:100*row.net/row.revenue,
    assets:row.assets,
    liabilities:row.assets-row.equity,
    equity:row.equity,
    operating:row.operating,
    capex:row.capex,
    cash:row.operating-row.capex,
    conversion:100*row.operating/row.net,
  };
}
export type Metric=keyof ReturnType<typeof metrics>;
export const ratios:Metric[]=['margin','profitMargin','conversion'];

export function dupont({current,prior}:Report){
  const assets=(current.assets+prior.assets)/2;
  const equity=(current.equity+prior.equity)/2;
  return {margin:current.net/current.revenue, turnover:current.revenue/assets, leverage:assets/equity, roe:current.net/equity};
}
