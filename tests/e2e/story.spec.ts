import { test, expect } from '@playwright/test'
import type { Page } from '@playwright/test'

// The story opens once its loading curtain lifts.
const opened = (page: Page) => expect(page.locator('.loader')).toHaveCount(0, { timeout: 30000 })

test('la portada carga sin errores y las anclas conservan historial', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  await expect(page.locator('header')).toHaveCount(0)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Bajo lasuperficie')
  await expect(page.locator('.cover-landscape')).toHaveJSProperty('complete', true)
  await opened(page)
  await page.getByRole('link', { name: 'Desliza para interactuar' }).click()
  await expect(page).toHaveURL(/#el-lago$/)
  await expect(page.locator('#el-lago')).toBeFocused()
  await page.goto('/#metales', { waitUntil: 'domcontentloaded' })
  await page.reload({ waitUntil: 'domcontentloaded' })
  await opened(page)
  await expect.poll(() => page.locator('#metales').evaluate((element) => Math.abs(element.getBoundingClientRect().top))).toBeLessThan(12)
  await page.goBack({ waitUntil: 'domcontentloaded' })
  await expect(page).toHaveURL(/#el-lago$/)
  expect(errors).toEqual([])
  const ids = await page.locator('[id]').evaluateAll((elements) => elements.map((element) => element.id))
  expect(new Set(ids).size).toBe(ids.length)
})

test('las fotografías tienen su lugar en el scroll y las cuencas mantienen sus datos', async ({ page }) => {
  await page.goto('/#archivo')
  await opened(page)
  // Each photograph has its own place along the scroll and settles into view there.
  const photos = page.locator('.archive-photo figure')
  await expect(photos).toHaveCount(4)
  await expect(photos.nth(1).locator('figcaption')).toContainText('Desborde del lago Titicaca')
  await photos.nth(3).scrollIntoViewIfNeeded()
  await expect(photos.nth(3).locator('figcaption')).toContainText('Reynaldo Yucra / 2026')
  await expect.poll(() => photos.nth(3).evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(0.9)
  await page.getByRole('button', { name: 'Lagunillas', exact: true }).click()
  await expect(page.locator('#basin-detail')).toContainText('2.67 mg/L')
  await expect(page.locator('#basin-detail')).toContainText('Sin excedencias')
  await page.getByRole('button', { name: 'Huancané', exact: true }).click()
  await expect(page.locator('#basin-detail')).toContainText('Cobre: 3.00 mg/L')
  await expect(page.locator('#basin-detail')).toContainText('Excede límite: 15 veces')
})

test('las escenas de los clips se recorren en 3D y de día, siguiendo el avance', async ({ page }) => {
  const videos: string[] = []
  page.on('request', (request) => { if (request.url().endsWith('.mp4')) videos.push(request.url()) })
  await page.goto('/#juliaca')
  await opened(page)
  const bounds = await page.locator('#juliaca').evaluate((element) => ({ top: element.getBoundingClientRect().top + scrollY, travel: element.clientHeight - innerHeight }))
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .6, behavior: 'instant' }), bounds)
  await expect(page.locator('#juliaca .street-portal canvas')).toHaveCount(1)
  await expect(page.locator('#juliaca .world-portal')).toHaveCSS('clip-path', 'none')
  await expect(page.locator('#juliaca .street-portal')).toHaveAttribute('aria-label', 'Ilustración animada de las edificaciones junto al curso del río')
  expect(videos).toEqual([])
})

test('el documental gestiona Escape, foco y bloqueo del desplazamiento', async ({ page }) => {
  await page.route('https://www.youtube-nocookie.com/**', (route) => route.fulfill({ contentType: 'text/html', body: '<html lang="es"><body>Reproductor externo simulado para probar el diálogo.</body></html>' }))
  await page.goto('/#documental')
  await opened(page)
  const launch = page.getByRole('button', { name: 'Ver documental Bajo la superficie' })
  await launch.click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await expect(page.locator('body')).toHaveCSS('position', 'fixed')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(launch).toBeFocused()
  await expect(page.locator('body')).not.toHaveCSS('position', 'fixed')
})

test('movimiento reducido es una lectura lineal y responde al cambio de preferencia', async ({ page }) => {
  await page.goto('/')
  const initialHeight = await page.locator('#inicio').evaluate((element) => element.clientHeight)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.story-root')).toHaveAttribute('data-motion', 'reduced')
  expect(await page.locator('#inicio').evaluate((element) => element.clientHeight)).toBeLessThan(initialHeight)
  await expect(page.locator('video')).toHaveCount(0)
  await expect(page.locator('#juliaca .scene-stage')).toHaveCSS('position', 'relative')
  await expect(page.locator('html')).not.toHaveClass(/lenis/)
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await expect(page.locator('.story-root')).toHaveAttribute('data-motion', 'full')
})

test('el mundo 3D acompaña portada, río Coata, metales, vertimientos y bahía, y el movimiento reducido lo retira', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/')
  await expect(page.locator('.world-layer.is-ready canvas')).toHaveCount(1, { timeout: 20000 })
  await opened(page)
  const steps = await page.locator('[data-world-step]').evaluateAll((elements) => elements.map((element) => element.getBoundingClientRect().top + scrollY))
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), steps[2])
  const juliacaLabel = page.locator('[data-label="juliaca"]')
  await expect.poll(() => juliacaLabel.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(0.5)
  // Río Coata: the camera flies up the river, then the clip opens from Juliaca.
  const river = await page.locator('#juliaca').evaluate((element) => ({ top: element.getBoundingClientRect().top + scrollY, travel: element.clientHeight - innerHeight }))
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .18, behavior: 'instant' }), river)
  await expect.poll(() => juliacaLabel.evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(0.5)
  await expect(page.locator('#juliaca .world-portal')).toHaveCSS('clip-path', /circle\(0px/)
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .75, behavior: 'instant' }), river)
  await expect(page.locator('#juliaca .world-portal')).toHaveCSS('clip-path', 'none')
  const stageTop = await page.locator('.metals-stage').evaluate((element) => element.getBoundingClientRect().top + scrollY)
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), stageTop)
  await page.getByRole('button', { name: 'Ilave', exact: true }).click()
  await expect(page.locator('#basin-detail')).toContainText('0.03 mg/L')
  await expect(page.locator('.world-label-anchor.is-focus')).toHaveText('Ilave')
  // Picking a label on the map selects its basin too.
  await page.getByRole('button', { name: 'Azángaro', exact: true }).click()
  const pucara = page.locator('[data-label="metales-pucara"]')
  await expect.poll(() => pucara.evaluate((element) => Number(getComputedStyle(element).opacity)), { timeout: 10000 }).toBeGreaterThan(0.6)
  await page.waitForTimeout(2500)
  const box = (await pucara.locator('.world-label').boundingBox())!
  await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2)
  await expect(page.locator('#basin-detail')).toContainText('128.07 mg/L')
  // Discharges take over the camera, one basin per step.
  const coataTop = await page.locator('#vertimiento-coata').evaluate((element) => element.getBoundingClientRect().top + scrollY)
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), coataTop)
  await expect(page.locator('.world-label-anchor.is-focus')).toHaveText('Coata', { timeout: 10000 })
  await expect(page.locator('#vertimiento-coata')).toContainText('(In situ: 4)')
  // The bay closes the flight: the camera reaches Puno, then its clip opens there.
  const bay = await page.locator('#bahia').evaluate((element) => ({ top: element.getBoundingClientRect().top + scrollY, travel: element.clientHeight - innerHeight }))
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .2, behavior: 'instant' }), bay)
  await expect.poll(() => page.locator('[data-label="puno"]').evaluate((element) => Number(getComputedStyle(element).opacity)), { timeout: 10000 }).toBeGreaterThan(0.5)
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .8, behavior: 'instant' }), bay)
  await expect(page.locator('#bahia .world-portal')).toHaveCSS('clip-path', 'none')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('.basin-map img')).toHaveCount(1)
  await expect(page.locator('.cover-landscape')).toBeVisible()
  expect(errors).toEqual([])
})

test('alteración del ecosistema: los peces bajo el agua y las aves en la orilla, una especie por tramo', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#ecosistema')
  await opened(page)
  await expect(page.getByRole('heading', { name: 'Alteración del ecosistema' })).toBeVisible()
  await expect(page.locator('.species-fish')).toHaveCount(3)
  await expect(page.locator('.species-bird')).toHaveCount(3)
  const depth = () => page.locator('#ecosistema').evaluate((element) => Number(getComputedStyle(element).getPropertyValue('--depth')))
  const visit = async (selector: string) => {
    const top = await page.locator(selector).evaluate((element) => element.getBoundingClientRect().top + scrollY + innerHeight * 0.6)
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), top)
  }
  // Under water, each fish arrives with its number.
  await visit('.species-fish:nth-child(2)')
  await expect.poll(depth).toBeGreaterThan(0.99)
  await expect(page.locator('.species-fish:nth-child(2) .species-count')).toHaveText('1200')
  await expect(page.locator('.species-fish:nth-child(3)')).toContainText('EXTINTO')
  // Back at the surface, the birds.
  await visit('.species-bird:nth-child(3)')
  await expect.poll(depth).toBeLessThan(0.01)
  await expect(page.locator('.species-bird:nth-child(3) .species-count')).toHaveText('1766')
  await expect.poll(() => page.locator('.species-bird:nth-child(3) .species-art').evaluate((element) => Number(getComputedStyle(element).opacity))).toBeGreaterThan(0.4)
  // The fish and bird icons jump along the chapter.
  await page.locator('.ecosystem-question').scrollIntoViewIfNeeded()
  await page.getByRole('link', { name: 'Aves' }).click()
  await expect(page).toHaveURL(/#aves$/)
  await expect(page.locator('#aves')).toBeFocused()
  // Simple reading: every species is visible, with its figures, without walking animations.
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.ecosystem-stage')).toBeHidden()
  await expect(page.locator('.bird-walk')).toHaveCount(0)
  await expect(page.locator('.species-fish:nth-child(1) .species-count')).toHaveText('3000')
  await expect(page.locator('.species-fish:nth-child(1) .species-art')).toBeVisible()
  expect(errors).toEqual([])
})

test('el fallo de video conserva el póster y el texto en lectura simple', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route('**/coata-1-*.mp4', (route) => route.abort())
  await page.goto('/#juliaca')
  await expect(page.locator('#juliaca video')).toHaveCount(0)
  await expect(page.locator('#juliaca .scene-poster')).toHaveJSProperty('complete', true)
  await expect(page.locator('#coata-contexto')).toContainText('primero hay que mirar al río')
})

test('los anchos de lectura no tienen desbordamiento horizontal', async ({ page }) => {
  await page.goto('/')
  for (const width of [360, 390, 768, 1440]) {
    await page.setViewportSize({ width, height: 900 })
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  }
})

test('Capachica: la orilla se abre en 3D, sus doce pasos siguen en orden y sin 3D se leen sobre imágenes fijas', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#capachica')
  await opened(page)
  const bounds = await page.locator('#capachica').evaluate((element) => ({ top: element.getBoundingClientRect().top + scrollY, travel: element.clientHeight - innerHeight }))
  await expect(page.locator('#capachica .street-portal canvas')).toHaveCount(1)
  await page.evaluate(({ top, travel }) => window.scrollTo({ top: top + travel * .5, behavior: 'instant' }), bounds)
  await expect(page.locator('#capachica .world-portal')).toHaveCSS('clip-path', 'none')
  const steps = page.locator('section[id^="capachica"] .scene-step')
  const texts = [
    'Los totorales del lago se están reduciendo', 'aproximadamente 42 mil habitantes', 'Riesgos de salud en', 'Ciclo de contagio',
    'ceguera, lagrimeo, legañas', 'los pobladores sacrifican al animal', 'problemas gastrointestinales agudos', 'productores de Capachica',
    'enfermedades renales', 'reclamos de las comunidades', 'atención especializada', 'Promesas sin respuestas',
  ]
  await expect(steps).toHaveCount(12)
  await expect(steps).toContainText(texts)
  // Back at the start, every chapter scene has let go of its canvas: only the world's is left.
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }))
  await expect(page.locator('canvas')).toHaveCount(1)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('canvas')).toHaveCount(0)
  await expect(page.locator('#capachica')).toHaveCount(1)
  await expect(steps).toContainText(texts)
  const stills = page.locator('section[id^="capachica"] .scene-poster')
  await expect(stills).toHaveCount(5)
  for (const still of await stills.all()) {
    await still.scrollIntoViewIfNeeded()
    await expect(still).toBeVisible()
    await expect.poll(() => still.evaluate((element) => element instanceof HTMLImageElement && element.naturalWidth > 0)).toBe(true)
  }
  expect(errors).toEqual([])
})
