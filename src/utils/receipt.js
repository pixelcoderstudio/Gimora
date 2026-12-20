import { money } from './commerce.js'

export function downloadDemoReceipt(order) {
  const lines = [
    'GEMORA / DEMONSTRATION RECEIPT',
    'No real order was placed. No payment was collected.',
    '',
    `Reference: ${order.reference}`,
    `Date: ${order.date}`,
    '',
    ...order.items.flatMap((item) => [
      `${item.name} x ${item.quantity}: ${money(item.price * item.quantity)}`,
      Object.entries(item.options)
        .map(([key, value]) => `  ${key}: ${value}`)
        .join('\n'),
      '',
    ]),
    `Subtotal: ${money(order.subtotal)}`,
    `Demo discount: -${money(order.discount)}`,
    `Gift wrapping: ${money(order.wrapping)}`,
    `${order.delivery} delivery: ${money(order.shipping)}`,
    `DEMO TOTAL: ${money(order.total)}`,
    '',
    ...(order.gift.wrap
      ? [
          `Packaging: ${order.gift.packaging}`,
          `Gift message: ${order.gift.message || '(none)'}`,
        ]
      : []),
    '',
    'Designed by PixelCoderStudio at Megamart.',
  ]
  const url = URL.createObjectURL(
    new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' })
  )
  const link = document.createElement('a')
  link.href = url
  link.download = `GEMORA-${order.reference}-demo.txt`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
