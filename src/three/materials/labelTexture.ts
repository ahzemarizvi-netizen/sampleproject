import * as THREE from 'three'

const SERIF = '"Cormorant Garamond", Georgia, serif'
const SANS = '"Manrope Variable", "Manrope", system-ui, sans-serif'

function spaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text]
  const widths = chars.map((c) => ctx.measureText(c).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let cx = x - total / 2
  chars.forEach((c, i) => {
    ctx.fillText(c, cx, y)
    cx += widths[i] + spacing
  })
}

/**
 * Silkscreen-style label drawn to a canvas. White-on-black so it can be used as an alphaMap
 * on a metallic gold material — the letters render as real reflective gold leaf.
 */
export function createLabelTexture(subtitle: string, detail: string) {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#fff'
  ctx.strokeStyle = '#fff'
  ctx.textAlign = 'left'
  ctx.textBaseline = 'middle'

  ctx.font = `400 168px ${SERIF}`
  spaced(ctx, 'NOIRÉ', 512 + 22, 190, 44)

  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.moveTo(392, 300)
  ctx.lineTo(632, 300)
  ctx.stroke()

  ctx.font = `600 40px ${SANS}`
  spaced(ctx, subtitle.toUpperCase(), 512, 362, 16)
  ctx.font = `500 26px ${SANS}`
  ctx.globalAlpha = 0.85
  spaced(ctx, detail.toUpperCase(), 512, 428, 10)

  const tex = new THREE.CanvasTexture(canvas)
  tex.anisotropy = 8
  tex.needsUpdate = true
  return tex
}

/** Large decorative wordmark rendered behind the hero bottle so the glass refracts it. */
export function createWordmarkTexture(text = 'NOIRÉ') {
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = 512
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0)
  grad.addColorStop(0, '#6e5630')
  grad.addColorStop(0.35, '#C6A15B')
  grad.addColorStop(0.5, '#E4C98C')
  grad.addColorStop(0.65, '#C6A15B')
  grad.addColorStop(1, '#6e5630')
  ctx.fillStyle = grad
  ctx.textBaseline = 'middle'
  ctx.font = `300 380px ${SERIF}`
  spaced(ctx, text, 1024 + 30, 270, 60)
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}

export async function fontsReady() {
  try {
    await Promise.all([document.fonts.load(`400 100px ${SERIF}`), document.fonts.load(`300 100px ${SERIF}`), document.fonts.load(`600 40px ${SANS}`)])
  } catch {
    /* fall back to system fonts */
  }
}
