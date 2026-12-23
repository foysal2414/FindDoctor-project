const formatter = new Intl.NumberFormat('en-BD', {
  style: 'currency',
  currency: 'BDT',
  maximumFractionDigits: 0,
})

export function formatCurrency(amount = 0) {
  return formatter.format(Number(amount) || 0)
}
