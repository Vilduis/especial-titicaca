import { BackSide, BufferAttribute, CanvasTexture, Color, ConeGeometry, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three'
import type { Matrix4 } from 'three'
import { place } from './instances'
import { noise, random } from './random'

// Daylight shared by the 3D scenes: sky, haze, sun and the hills around.

export const skyPalette = {
  skyTop: '#3d7fc4',
  skyHorizon: '#d6e6ef',
  fog: '#c3d6e0',
  hill: '#7d8a4e',
  hillRock: '#8f7f5e',
}

export const SUN = new Vector3(-0.5, 0.72, 0.48).normalize()
export const FOG_NEAR = 180
export const FOG_FAR = 1700

export function skyMaterial() {
  return new ShaderMaterial({
    side: BackSide,
    depthWrite: false,
    fog: false,
    uniforms: {
      top: { value: new Color(skyPalette.skyTop) },
      horizon: { value: new Color(skyPalette.skyHorizon) },
      sun: { value: SUN },
    },
    vertexShader: /* glsl */ `
      varying vec3 vDirection;
      void main() {
        vDirection = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 sun;
      varying vec3 vDirection;
      void main() {
        float h = max(vDirection.y, 0.0);
        vec3 color = mix(horizon, top, pow(h, 0.45));
        float glow = max(dot(vDirection, sun), 0.0);
        color += vec3(1.0, 0.95, 0.85) * (pow(glow, 900.0) * 6.0 + pow(glow, 12.0) * 0.18);
        gl_FragColor = vec4(color, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  })
}

export function canvas(width: number, height: number) {
  const element = document.createElement('canvas')
  element.width = width
  element.height = height
  return [element, element.getContext('2d')!] as const
}

/** Soft white blob for cloud sprites. */
export function cloudTexture() {
  const size = 256
  const [element, g] = canvas(size, size)
  const rand = random(97)
  for (let i = 0; i < 22; i++) {
    const x = size * (0.2 + rand() * 0.6), y = size * (0.35 + rand() * 0.35), r = size * (0.08 + rand() * 0.16)
    const puff = g.createRadialGradient(x, y, 0, x, y, r)
    puff.addColorStop(0, 'rgb(255 255 255 / 55%)')
    puff.addColorStop(1, 'rgb(255 255 255 / 0%)')
    g.fillStyle = puff
    g.fillRect(x - r, y - r, r * 2, r * 2)
  }
  const result = new CanvasTexture(element)
  result.colorSpace = SRGBColorSpace
  return result
}

export function hillGeometry(seed: number) {
  const geometry = new ConeGeometry(1, 1, 11, 6)
  geometry.translate(0, 0.5, 0)
  const position = geometry.getAttribute('position')
  const colors = new Float32Array(position.count * 3)
  const green = new Color(skyPalette.hill), rock = new Color(skyPalette.hillRock), color = new Color()
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i), y = position.getY(i), z = position.getZ(i)
    if (y > 0.01 && y < 0.99) {
      const n = noise(x * 2.3 + seed * 3.1, z * 2.3 + y * 4 + seed)
      const push = 0.75 + n * 0.55
      position.setXYZ(i, x * push, y * (0.9 + n * 0.25), z * push)
    }
    color.copy(green).lerp(rock, Math.min(1, Math.max(0, (y - 0.45) * 1.6)) * 0.8).multiplyScalar(0.85 + noise(x * 5 + seed, z * 5) * 0.3)
    colors.set([color.r, color.g, color.b], i * 3)
  }
  geometry.setAttribute('color', new BufferAttribute(colors, 3))
  geometry.computeVertexNormals()
  return geometry
}

export function buildHills() {
  const rand = random(41)
  const hills: { matrix: Matrix4; seed: number }[] = []
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + rand() * 0.2
    const distance = 700 + rand() * 500
    const height = 50 + rand() * 120
    const radius = 160 + rand() * 200
    hills.push({ matrix: place(Math.cos(angle) * distance, -4, Math.sin(angle) * distance - 80, radius, height, radius * (0.7 + rand() * 0.6), rand() * 6.28), seed: i })
  }
  return hills
}
