export const paymentMethods = [
  { value: 'lumicash', label: 'Lumicash' },
  { value: 'ecocash', label: 'EcoCash' },
  { value: 'ihela', label: 'Ihela' },
  { value: 'cash_on_delivery', label: 'Paiement à la livraison' },
]

export function paymentMethodLabel(value) {
  return paymentMethods.find((method) => method.value === value)?.label || value
}
