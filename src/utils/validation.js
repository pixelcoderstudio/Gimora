export function validateCheckout(details, step) {
  const errors = {}
  const text = (key) => String(details[key] || '').trim()
  if (step === 0 || step === 3) {
    if (text('name').length < 2) errors.name = 'Please enter your full name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text('email')))
      errors.email = 'Please enter a valid email address.'
    if (
      !/^[+\d\s().-]{6,25}$/.test(text('phone')) ||
      text('phone').replace(/\D/g, '').length < 6
    )
      errors.phone = 'Please enter a valid phone number.'
  }
  if (step === 1 || step === 3) {
    for (const [key, label] of [
      ['country', 'country'],
      ['city', 'city'],
      ['address', 'street address'],
      ['postal', 'postal code'],
    ]) {
      if (text(key).length < 2) errors[key] = `Please enter your ${label}.`
    }
  }
  return errors
}
