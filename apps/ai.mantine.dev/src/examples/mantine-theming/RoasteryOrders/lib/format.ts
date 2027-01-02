const currency = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' });
const kg = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 2 });

export const formatMoney = (value: number) => currency.format(value);
export const formatKg = (value: number) => `${kg.format(value)} kg`;
export const formatNumber = (value: number) => kg.format(value);
