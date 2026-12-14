const currency = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const dateFormat = new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' });

export function formatCurrency(value: string | number): string {
  return currency.format(Number(value));
}

export function formatDate(value: string): string {
  return dateFormat.format(new Date(value));
}
