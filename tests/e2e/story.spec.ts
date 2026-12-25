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

test('las fotos del ecosistema pasan de una en una con el scroll y en lectura simple se ven todas', async ({ page }) => {
  await page.goto('/#aves')
  await opened(page)
  const photos = page.locator('.social-photo')
  await expect(photos).toHaveCount(3)
  await expect(page.getByRole('heading', { name: 'Lo que no muestra las redes sociales' })).toBeAttached()
  const opacities = () => photos.evaluateAll((items) => items.map((item) => Number(getComputedStyle(item).opacity).toFixed(2)).join(' '))
  const scrollTo = (part: number) => page.evaluate((at) => {
    const box = document.querySelector('.social')!.getBoundingClientRect()
    window.scrollTo({ top: box.top + scrollY + (box.height - innerHeight) * at, behavior: 'instant' })
  }, part)
  for (const [part, shown] of [[0.1, '1.00 0.35 0.00'], [0.5, '0.35 1.00 0.35'], [0.95, '0.00 0.35 1.00']] as const) {
    await scrollTo(part)
    await expect.poll(opacities).toBe(shown)
  }
  await expect(photos.nth(2)).toBeInViewport({ ratio: 0.99 })
  await expect(photos.nth(2)).toContainText('Botaderos en islas de los uros')
  await expect.poll(() => photos.nth(2).locator('img').evaluate((image: HTMLImageElement) => image.naturalWidth)).toBe(790)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect.poll(opacities).toBe('1.00 1.00 1.00')
  const tops = await photos.evaluateAll((items) => items.map((item) => item.getBoundingClientRect()).map(({ top, bottom }) => [top, bottom]))
  expect(tops[1][0]).toBeGreaterThan(tops[0][1])
  expect(tops[2][0]).toBeGreaterThan(tops[1][1])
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

test('Capachica: la orilla se abre en 3D, sus quince pasos siguen en orden y sin 3D se leen sobre imágenes fijas', async ({ page }) => {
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
    'Los totorales del lago se están reduciendo', 'EL DETERIORO DE LA TOTORA', 'aproximadamente 42 mil habitantes', 'Riesgos de salud en', 'Ciclo de contagio',
    'ceguera, lagrimeo, legañas', 'los pobladores sacrifican al animal', 'problemas gastrointestinales agudos', 'productores de Capachica',
    'LAS VOCES QUE NADIE ESCUCHA', 'enfermedades renales', 'A 13 Kilómetros del olvido', 'reclamos de las comunidades', 'atención especializada', 'Promesas sin respuestas',
  ]
  await expect(steps).toHaveCount(15)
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

test('la comparación de la totora responde al puntero y al teclado, deja desplazar y en lectura simple lo muestra todo', async ({ page, isMobile }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/#capachica-totora')
  await opened(page)
  const step = page.locator('#capachica-totora')
  const slider = step.getByRole('slider')
  const healthy = step.locator('.totora-healthy-side li')
  const sick = step.locator('.totora-sick-side li')
  const plant = step.getByRole('img', { name: 'Totora sana completa' })
  await expect(plant).toHaveJSProperty('naturalWidth', 468)
  await expect(healthy).toHaveText(['Pequeñas flores', 'Tallos verdes, resistentes y flexibles', 'Raíces blancas o levemente café'])
  await expect(sick).toHaveText(['Escasa presencia de flores', 'Tallos más oscuros, quebradizos o con manchas irregulares', 'Raíces y rizomas en tonos marrones o con mal olor'])

  // Where the line rests (--totora-v) and which descriptions show for it.
  const rests = async (side: -1 | 0 | 1) => {
    await expect(slider).toHaveAttribute('aria-valuenow', String(side))
    await expect(slider).toHaveAttribute('aria-valuetext', { [-1]: 'Totora enferma', 0: 'Mitad sana, mitad enferma', 1: 'Totora sana' }[side])
    await expect.poll(() => step.locator('.totora').evaluate((element) => Number(element.style.getPropertyValue('--totora-v')))).toBe(side)
    for (const card of await healthy.all()) await expect(card).toHaveCSS('opacity', side === 1 ? '1' : '0')
    for (const card of await sick.all()) await expect(card).toHaveCSS('opacity', side === -1 ? '1' : '0')
  }
  // Drags the handle by a fraction of half the plant's width, one whole step.
  const drag = async (steps: number) => {
    const box = (await slider.boundingBox())!
    const half = (await plant.boundingBox())!.width / 2
    const y = box.y + box.height / 2
    await page.mouse.move(box.x + box.width / 2, y)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width / 2 + half * steps, y, { steps: 6 })
    await page.mouse.up()
  }
  await expect(slider).toHaveAttribute('aria-valuetext', 'Mitad sana, mitad enferma')
  await drag(0.5)
  await rests(1)
  await drag(-1.6)
  await rests(-1)
  await drag(0.95)
  await rests(0)

  await slider.focus()
  for (const [key, side] of [['ArrowRight', 1], ['ArrowLeft', 0], ['ArrowLeft', -1], ['ArrowRight', 0], ['End', 1], ['Home', -1]] as const) {
    await page.keyboard.press(key)
    await rests(side)
  }

  const scrolled = () => page.evaluate(() => scrollY)
  const before = await scrolled()
  if (isMobile) {
    // Real touches: sideways compares, upwards scrolls the page.
    const touch = await page.context().newCDPSession(page)
    const swipe = async (dx: number, dy: number) => {
      const box = (await plant.boundingBox())!
      const x = box.x + box.width / 2
      const y = box.y + box.height * 0.6
      await touch.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] })
      for (let i = 1; i <= 12; i++) await touch.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: x + dx * i / 12, y: y + dy * i / 12 }] })
      await touch.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] })
    }
    await swipe(150, 0)
    await rests(1)
    expect(await scrolled()).toBe(before)
    await swipe(0, -260)
    await expect.poll(scrolled).toBeGreaterThan(before + 100)
    await rests(1)
  } else {
    await plant.hover({ force: true })
    await page.mouse.wheel(0, 500)
    await expect.poll(scrolled).toBeGreaterThan(before + 300)
  }

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.story-root')).toHaveAttribute('data-motion', 'reduced')
  await step.scrollIntoViewIfNeeded()
  for (const card of await step.locator('li').all()) await expect(card).toHaveCSS('opacity', '1')
  const names = step.locator('p', { hasText: /^Totora (sana|enferma)$/ })
  await expect(names).toHaveCount(2)
  for (const name of await names.all()) await expect(name).toHaveCSS('opacity', '1')
  // Nothing in the linear layout sits on top of anything else.
  const overlaps = await step.evaluate((element) => {
    const boxes = [...element.querySelectorAll('h2, li, p, img:first-of-type')].map((node) => ({ text: node.textContent, box: node.getBoundingClientRect() }))
    return boxes.flatMap((a, i) => boxes.slice(i + 1)
      .filter((b) => a.box.left < b.box.right - 1 && b.box.left < a.box.right - 1 && a.box.top < b.box.bottom - 1 && b.box.top < a.box.bottom - 1)
      .map((b) => `${a.text} / ${b.text}`))
  })
  expect(overlaps).toEqual([])
  await slider.focus()
  await page.keyboard.press('End')
  await expect(slider).toHaveAttribute('aria-valuetext', 'Totora sana')
  await expect(step.locator('.totora')).toHaveAttribute('style', /--totora-v: 1\.0000/)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
})

test('los testimonios se abren con clic o teclado, avanzan con su audio, devuelven el foco y callan al salir', async ({ page }) => {
  const errors: string[] = []
  const audios: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => { if (request.url().endsWith('.mp3')) audios.push(request.url()) })
  await page.goto('/#capachica-testimonios')
  await opened(page)
  const step = page.locator('#capachica-testimonios')
  const audio = step.locator('audio')
  const figure = (name: string) => step.getByRole('button', { name: `Ver testimonio de ${name}` })
  const card = (name: string) => step.getByRole('group', { name })
  const next = step.getByRole('button', { name: 'Continuar testimonio' })
  const close = step.getByRole('button', { name: 'Cerrar testimonio' })
  const paused = () => audio.evaluate((element: HTMLAudioElement) => element.paused)
  const source = () => audio.evaluate((element: HTMLAudioElement) => element.src.split('/').at(-1))
  const enter = () => step.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }))

  await expect(step.getByRole('heading', { level: 2 })).toHaveText('LAS VOCES QUE NADIE ESCUCHA')
  await expect(step).toContainText('Haz click en los pobladores para conocer su historia')
  await expect(step.locator('.testimonios-figure')).toHaveCount(3)
  await expect(step.locator('.testimonios')).toHaveCSS('opacity', '1')
  for (const image of await step.locator('.testimonios-figure img').all()) await expect.poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBeGreaterThan(0)
  expect(audios).toEqual([])

  await figure('Juliana Churata').click()
  await expect(card('Juliana Churata')).toBeFocused()
  await expect(card('Juliana Churata')).toContainText('La contaminación viene de ese río.')
  await expect(step.locator('.testimonios-group')).toHaveAttribute('inert', '')
  await expect.poll(paused).toBe(false)
  await expect(step.getByRole('button', { name: 'Pausar audio' })).toBeVisible()
  expect(await source()).toBe('juliana_1.mp3')
  await audio.dispatchEvent('ended')
  await expect(card('Juliana Churata')).toContainText('Mis pies me duelen demasiado.')
  await expect.poll(source).toBe('juliana_2.mp3')
  await audio.dispatchEvent('ended')
  await expect(card('Juliana Churata')).toContainText('Mis pies me duelen demasiado.')
  await expect(step.getByRole('button', { name: 'Reproducir audio' })).toBeVisible()
  await close.click()
  await expect(card('Juliana Churata')).toHaveCount(0)
  await expect(figure('Juliana Churata')).toBeFocused()
  expect(await paused()).toBe(true)

  await figure('Feliciana Suaña').focus()
  await page.keyboard.press('Enter')
  await expect(card('Feliciana Suaña')).toContainText('Yo estoy enferma por metales pesados')
  await step.getByRole('button', { name: 'Pausar audio' }).click()
  expect(await paused()).toBe(true)
  // Silent, moving on stays silent; turning the sound back on plays this fragment.
  await next.click()
  await expect(card('Feliciana Suaña')).toContainText('Desde ahora ya no lo consumimos.')
  expect(await paused()).toBe(true)
  await step.getByRole('button', { name: 'Reproducir audio' }).click()
  await expect.poll(paused).toBe(false)
  expect(await source()).toBe('feliciana_2.mp3')
  await next.click()
  await expect(card('Feliciana Suaña')).toContainText('Mi hija también tiene metal pesado')
  await page.keyboard.press('Escape')
  await expect(card('Feliciana Suaña')).toHaveCount(0)
  await expect(figure('Feliciana Suaña')).toBeFocused()
  expect(await paused()).toBe(true)

  // The page still scrolls with a person open, and leaving the step closes and silences.
  await figure('Victor Chata Grande').click()
  await expect(card('Victor Chata Grande')).toContainText('Para el ganado estamos consumiendo agua')
  await expect.poll(paused).toBe(false)
  await page.locator('#capachica-reclamos').evaluate((element) => element.scrollIntoView({ behavior: 'instant' }))
  await expect(card('Victor Chata Grande')).toHaveCount(0)
  expect(await paused()).toBe(true)

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.story-root')).toHaveAttribute('data-motion', 'reduced')
  await enter()
  await expect(step.locator('.testimonios-background')).toBeVisible()
  await figure('Victor Chata Grande').click()
  await expect(card('Victor Chata Grande')).toContainText('Para el ganado estamos consumiendo agua')
  await expect.poll(paused).toBe(false)
  await close.click()
  await expect(figure('Victor Chata Grande')).toBeFocused()
  expect(await paused()).toBe(true)
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
})

test('la historia de Arturo abre su ruta, que avanza por sus tres tramos, y devuelve el foco al cerrar', async ({ page, isMobile }) => {
  test.setTimeout(60000) // The three legs draw in real time, twice.
  const errors: string[] = []
  const routeRequests: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => { if (request.url().endsWith('mapa-ruta.webp')) routeRequests.push(request.url()) })
  await page.goto('/#capachica-arturo')
  await opened(page)
  const step = page.locator('#capachica-arturo')
  await expect(step.getByRole('heading', { level: 2 })).toHaveText('MINERÍA Y COBERTURA DE SALUD EN PUNO')
  await expect(step.getByRole('heading', { level: 3 })).toHaveText('Arturo Ticona: A 13 Kilómetros del olvido')
  await expect(step).toContainText('"Los doctores me dijeron que no tiene cura", lamenta.')
  await expect(step).toContainText('donde la salud se sigue midiendo en horas de camino.')
  await expect(step.locator('.arturo')).toHaveCSS('opacity', '1')
  const portrait = step.getByRole('img', { name: 'Arturo Ticona' })
  await expect.poll(() => portrait.evaluate((element: HTMLImageElement) => element.naturalWidth)).toBe(202)
  expect(routeRequests).toEqual([])

  const launch = step.getByRole('button', { name: 'Ver su ruta' })
  const dialog = page.getByRole('dialog')
  const cards = dialog.locator('.route-card')
  const texts = [
    'Arturo salió de su pueblo natal en busca de un lugar con mayor acceso a la salud',
    'Regresó a Coata con un diagnóstico claro y recién pudo iniciar su tratamiento en San Román.',
    'debía recorrer 13 kilómetros diarios para recibir tratamiento en una clínica privada.',
  ]
  const open = async () => {
    await launch.focus()
    await page.keyboard.press('Enter')
    await expect(dialog).toBeVisible()
    await expect(page.locator('body')).toHaveCSS('position', 'fixed')
  }
  const closed = async () => {
    await expect(dialog).toHaveCount(0)
    await expect(launch).toBeFocused()
    await expect(page.locator('body')).not.toHaveCSS('position', 'fixed')
  }
  // Each card stays on screen and leaves the route's three places in sight.
  const clear = async () => {
    await expect.poll(() => dialog.evaluate((element) => {
      const places = [...element.querySelectorAll('[data-arrive] circle:last-child')].map((node) => node.getBoundingClientRect())
      return [...element.querySelectorAll('.route-card')].filter((card) => getComputedStyle(card).visibility === 'visible').filter((card) => {
        const box = card.getBoundingClientRect()
        const outside = box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight
        return outside || places.some((place) => place.left < box.right && box.left < place.right && place.top < box.bottom && box.top < place.bottom)
      }).length
    })).toBe(0)
  }

  await open()
  await expect(dialog.locator('ol > li')).toHaveCount(3)
  await expect(cards).toContainText(texts)
  await expect(dialog.getByRole('img', { name: /Arequipa \(Perú\)/ })).toBeVisible()
  expect(routeRequests).toHaveLength(1)
  for (let n = 0; n < 3; n++) {
    await expect(cards.nth(n)).toBeVisible()
    if (n < 2) await expect(cards.nth(n + 1)).toBeHidden()
    await expect(dialog.locator(`[data-arrive="${n + 1}"]`).first()).toHaveCSS('opacity', '1')
    await clear()
    if (isMobile) {
      await expect(dialog).toContainText(`Paso ${n + 1} de 3`)
      if (n < 2) await dialog.getByRole('button', { name: 'Siguiente paso' }).click()
    }
  }
  if (isMobile) await expect(dialog.getByRole('button', { name: 'Siguiente paso' })).toHaveCount(0)
  else for (const card of await cards.all()) await expect(card).toBeVisible()
  await page.keyboard.press('Escape')
  await closed()
  await open()
  await dialog.getByRole('button', { name: 'Cerrar' }).click()
  await closed()

  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(page.locator('.story-root')).toHaveAttribute('data-motion', 'reduced')
  await step.scrollIntoViewIfNeeded()
  await open()
  for (const n of isMobile ? [1] : [1, 2, 3]) await expect(dialog.locator(`[data-arrive="${n}"]`).first()).toHaveCSS('opacity', '1')
  if (isMobile) await expect(dialog).toContainText('Paso 1 de 3')
  else for (const card of await cards.all()) await expect(card).toHaveCSS('opacity', '1')
  await page.keyboard.press('Escape')
  await closed()
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
  expect(errors).toEqual([])
})

test('el mapa de provincias sigue a la ruta: trece provincias, sus puntos y sus fichas, con ratón, toque y teclado', async ({ page, isMobile }) => {
  test.setTimeout(60000)
  const errors: string[] = []
  const maps: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('request', (request) => { const file = request.url().match(/salud\/(mapa-seleccion|provincia-[a-z-]+)\.webp/); if (file) maps.push(file[1]) })
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/#capachica-arturo')
  await opened(page)
  const launch = page.getByRole('button', { name: 'Ver su ruta' })
  const dialog = page.getByRole('dialog')
  const shapes = dialog.locator('.province-shape')
  const card = dialog.locator('.province-card')
  const points = dialog.locator('circle.province-point')
  const back = dialog.getByRole('button', { name: 'Volver' })
  const enter = async () => { if (isMobile) await dialog.getByRole('button', { name: /Entrar/ }).click() }
  const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
  const inside = () => card.evaluate((element) => {
    const boxes = [element, element.querySelector('.province-badge')!].map((node) => node.getBoundingClientRect())
    return boxes.every((box) => box.left >= 0 && box.top >= 0 && box.right <= innerWidth && box.bottom <= innerHeight)
  })

  await launch.click()
  await expect(dialog).toBeVisible()
  if (isMobile) for (let n = 0; n < 2; n++) await dialog.getByRole('button', { name: 'Siguiente paso' }).click()
  expect(maps).toEqual([])
  await dialog.getByRole('button', { name: 'Ver el mapa de provincias' }).click()
  await expect(shapes).toHaveCount(13)
  await expect(dialog.getByRole('button', { name: 'San Antonio de Putina' })).toBeVisible()
  await expect(dialog).toContainText(isMobile ? 'Toca una provincia en el mapa para seleccionarla' : 'Haz clic en cada provincia para conocer más información')
  expect(await overflow()).toBeLessThanOrEqual(1)
  await expect.poll(() => maps).toEqual(isMobile ? [] : ['mapa-seleccion'])

  const puno = dialog.getByRole('button', { name: 'Puno', exact: true })
  if (isMobile) {
    await puno.tap()
    await expect(puno).toHaveAttribute('aria-pressed', 'true')
    await expect(points).toHaveCount(0)
  } else {
    await puno.hover()
    await expect(dialog.locator('.province-caption')).toHaveText('Puno')
  }
  if (isMobile) await enter()
  else await puno.click()
  await expect(points).toHaveCount(77)
  await expect(back).toBeFocused()
  await expect(dialog).toContainText('Haz clic en cualquier punto para conocer más información por color')
  await expect.poll(() => maps.filter((name) => name.startsWith('provincia-'))).toEqual(['provincia-puno'])

  // A post's card, literal; another post of the same colour moves it.
  const first = dialog.locator('circle[cx="584"][cy="433"]')
  const second = dialog.locator('circle[cx="597"][cy="536"]')
  await first.click()
  for (const text of ['Puno', 'Cantidad total: 81', 'Activo: 81 puestos', 'Desactivado: 0 puestos', 'Categoría: Posta básica (I-1) y Puesto c/médico (I-2)', 'Clasificación: PUESTOS DE SALUD O POSTAS DE SALUD']) await expect(card).toContainText(text)
  expect(await inside()).toBe(true)
  const before = await card.boundingBox()
  await second.click()
  await expect(card).toHaveCount(1)
  await expect(second).toHaveAttribute('data-on')
  await expect(first).not.toHaveAttribute('data-on')
  if (!isMobile) expect(await card.boundingBox()).not.toEqual(before)
  await second.click()
  await expect(card).toHaveCount(0)
  await first.click()
  await page.keyboard.press('Escape')
  await expect(card).toHaveCount(0)
  await expect(dialog).toBeVisible()
  if (isMobile) await dialog.getByRole('button', { name: 'Ver leyenda' }).click()
  await dialog.getByRole('button', { name: /ZONA RIESGO MEDIO/ }).click()
  await expect(card).toContainText('Cantidad total: 37')
  expect(await inside()).toBe(true)

  await back.click()
  await expect(puno).toBeFocused()

  const putina = dialog.getByRole('button', { name: 'San Antonio de Putina' })
  await putina.focus()
  await page.keyboard.press('Enter')
  await enter()
  await expect(points).toHaveCount(9)
  await dialog.getByRole('tab', { name: 'SÉCTOR SALUD' }).focus()
  await page.keyboard.press('ArrowRight')
  await expect(dialog.getByRole('tab', { name: 'SÉCTOR MINERÍA' })).toHaveAttribute('aria-selected', 'true')
  await expect(points).toHaveCount(0)
  await expect(dialog.locator('[data-mine]')).toHaveCount(6)
  await dialog.getByRole('button', { name: /^Untuca-Cori Puno/ }).focus()
  await page.keyboard.press('Enter')
  for (const text of ['Untuca-Cori Puno', 'Tipo: Minería formal registrada', 'EESS más cercano: CAPILLA PAMPA (I-1)', 'Distancia: 13.3 km', '*Con cobertura a 13.3 km del EESS más cercano']) await expect(card).toContainText(text)
  expect(await inside()).toBe(true)
  expect(await overflow()).toBeLessThanOrEqual(1)
  // Escape: first the card, then the dialog.
  await page.keyboard.press('Escape')
  await expect(card).toHaveCount(0)
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  await expect(launch).toBeFocused()
  await expect(page.locator('body')).not.toHaveCSS('position', 'fixed')
  expect(errors).toEqual([])
})

test('con movimiento normal, la flecha del tercer tramo lleva al mapa y a una provincia', async ({ page, isMobile }) => {
  test.setTimeout(60000) // The route draws in real time.
  await page.goto('/#capachica-arturo')
  await opened(page)
  const launch = page.getByRole('button', { name: 'Ver su ruta' })
  await launch.click()
  const dialog = page.getByRole('dialog')
  if (isMobile) for (let n = 0; n < 2; n++) await dialog.getByRole('button', { name: 'Siguiente paso' }).click()
  await dialog.getByRole('button', { name: 'Ver el mapa de provincias' }).click({ timeout: 15000 })
  await expect(dialog.locator('.province-shape')).toHaveCount(13)
  await dialog.getByRole('button', { name: 'Lampa' }).click()
  if (isMobile) await dialog.getByRole('button', { name: /Entrar/ }).click()
  await expect(dialog.locator('circle.province-point')).toHaveCount(27)
  await dialog.getByRole('button', { name: 'Cerrar' }).click()
  await expect(dialog).toHaveCount(0)
  await expect(launch).toBeFocused()
})

test('un enlace directo a un paso abre su escena 3D sin tener que desplazar', async ({ page }) => {
  for (const id of ['capachica-totora', 'capachica-promesas']) {
    await page.goto('about:blank')
    await page.goto(`/#${id}`)
    await opened(page)
    await expect(page.locator(`#${id}`)).toBeInViewport()
    await expect(page.locator('#capachica .world-portal')).toHaveCSS('clip-path', 'none')
  }
})

test('la historia termina en los créditos: ocho áreas que se despliegan de una en una', async ({ page }) => {
  await page.goto('/#capachica-promesas')
  await opened(page)
  // The credits follow the last step, and its text is clear of their veil while it is read.
  const text = page.locator('#capachica-promesas .scene-copy')
  await text.evaluate((element) => element.scrollIntoView({ block: 'center', behavior: 'instant' }))
  expect(await page.evaluate(() => document.querySelector('.credits-veil')!.getBoundingClientRect().top - document.querySelector('#capachica-promesas .scene-copy')!.getBoundingClientRect().bottom)).toBeGreaterThan(0)
  const credits = page.locator('#creditos')
  await credits.evaluate((element) => element.scrollIntoView({ behavior: 'instant' }))
  await expect(credits.getByRole('heading', { level: 2 })).toHaveText('Créditos')
  const areas = credits.locator('details')
  await expect(areas).toHaveCount(8)
  await areas.nth(0).locator('summary').click()
  await expect(areas.nth(0).getByText('Mayté Ciriaco')).toBeVisible()
  await areas.nth(5).locator('summary').focus()
  await page.keyboard.press('Enter')
  await expect(areas.nth(5).getByText('Joselyn Gavancho')).toBeVisible()
  await expect(areas.nth(0)).not.toHaveAttribute('open')
  const logo = credits.getByRole('img')
  await logo.scrollIntoViewIfNeeded()
  await expect(logo).toHaveJSProperty('naturalWidth', 640)
  await expect(credits).toContainText('· Lago Titicaca')
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(1)
})
