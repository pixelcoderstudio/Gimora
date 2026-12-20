import { braceletGuide, chainGuide, ringGuide } from './sizing.js'

export const metals = [
  { name: 'Yellow Gold', color: '#caa45d', adjustment: 0 },
  { name: 'White Gold', color: '#d6d5d0', adjustment: 25 },
  { name: 'Rose Gold', color: '#d9a494', adjustment: 20 },
]
export const ringSizes = ringGuide.map((item) => item.size)
export const necklaceLengths = chainGuide.map((item) => item.size)
export const braceletSizes = braceletGuide.map((item) => item.size)
export const stoneOptions = [
  { name: 'Diamond', adjustment: 80 },
  { name: 'Pearl', adjustment: 35 },
  { name: 'No stone', adjustment: 0 },
]
export const finishOptions = [
  { name: 'Polished', adjustment: 0 },
  { name: 'Brushed', adjustment: 20 },
]
export const pendantOptions = [
  { name: 'Classic', adjustment: 0 },
  { name: 'Diamond', adjustment: 80 },
  { name: 'Pearl', adjustment: 35 },
]
export const designOptions = [
  { name: 'Classic', adjustment: 0 },
  { name: 'Diamond detail', adjustment: 80 },
]
export const adjustmentFor = (list, value) =>
  list.find((item) => item.name === value)?.adjustment || 0
