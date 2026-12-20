export const ringGuide = [
  { size: '5', circumference: 49.3 },
  { size: '6', circumference: 51.9 },
  { size: '7', circumference: 54.4 },
  { size: '8', circumference: 57 },
  { size: '9', circumference: 59.5 },
]
export const chainGuide = [
  {
    size: '16 in',
    cm: 40.6,
    title: 'Close to the collarbone',
    description:
      'A shorter line for an open neckline or the first layer in a stack.',
    depth: 118,
  },
  {
    size: '18 in',
    cm: 45.7,
    title: 'A little below the collarbone',
    description: 'An easy everyday length with room for a small pendant.',
    depth: 153,
  },
  {
    size: '20 in',
    cm: 50.8,
    title: 'A longer, relaxed drape',
    description:
      'A little more length, lovely on its own or as a second layer.',
    depth: 190,
  },
]
export const braceletGuide = [
  { size: 'Small', length: 160 },
  { size: 'Medium', length: 180 },
  { size: 'Large', length: 200 },
]
export const fitGroups = ['Rings', 'Necklaces', 'Bracelets']
export const emptyFit = { Rings: '', Necklaces: '', Bracelets: '' }
export function validateFit(value) {
  const choices = {
    Rings: ringGuide,
    Necklaces: chainGuide,
    Bracelets: braceletGuide,
  }
  return Object.fromEntries(
    fitGroups.map((group) => [
      group,
      choices[group].some((item) => item.size === value?.[group])
        ? value[group]
        : '',
    ])
  )
}

export function recommendRing(measure, unit = 'mm', method = 'circumference') {
  let mm = Number(measure)
  if (!String(measure).trim() || !Number.isFinite(mm) || mm <= 0)
    return {
      error: 'Enter a positive measurement to find your nearest sample size.',
    }
  if (unit === 'in') mm *= 25.4
  if (method === 'diameter') mm *= Math.PI
  if (mm < 48 || mm > 61)
    return {
      error:
        'This measurement is outside our sample US 5-9 range. A jeweler can help with a wider range of sizes.',
    }
  const choice = ringGuide.reduce((best, item) =>
    Math.abs(item.circumference - mm) < Math.abs(best.circumference - mm)
      ? item
      : best
  )
  return { ...choice, measured: mm }
}

export function recommendBracelet(measure, unit = 'cm', fit = 'comfortable') {
  let mm = Number(measure)
  if (!String(measure).trim() || !Number.isFinite(mm) || mm <= 0)
    return { error: 'Enter your wrist circumference to find a sample fit.' }
  mm *= unit === 'in' ? 25.4 : 10
  if (mm < 125 || mm > 190)
    return {
      error:
        'Our sample guide covers wrists from 12.5 to 19 cm. Ask a jeweler for advice outside this range.',
    }
  const allowance = fit === 'relaxed' ? 20 : 10
  const choice = braceletGuide.find((item) => item.length >= mm + allowance)
  return choice
    ? { ...choice, measured: mm, allowance }
    : {
        error:
          'A relaxed fit would need a length above our sample range. Try a comfortable fit or ask a jeweler for guidance.',
      }
}
