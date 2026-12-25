import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const output = resolve('.impeccable/review')
await mkdir(output, { recursive: true })
const server = spawn(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4175', '--strictPort'], { stdio: 'ignore' })
const browser = await chromium.launch({ channel: process.env.PW_CHANNEL ?? 'msedge', headless: true })
try {
  await new Promise((ready) => setTimeout(ready, 1500))
  for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport, isMobile: name === 'mobile', hasTouch: name === 'mobile' })
    const errors = []
    page.on('pageerror', (error) => errors.push(error.message))
    page.on('console', (message) => { if (message.type() === 'warning') errors.push(message.text()) })
    await page.goto('http://127.0.0.1:4175', { waitUntil: 'domcontentloaded' })
    await page.evaluate(() => document.fonts.ready)
    await page.locator('.cover-landscape').evaluate((image) => image.decode())
    await page.screenshot({ path: `${output}/${name}.png` })
    for (const id of ['juliaca', 'archivo', 'metales', 'vertimiento-coata']) {
      await page.evaluate((id) => {
        const section = document.getElementById(id)
        window.scrollTo({ top: section.getBoundingClientRect().top + scrollY + (id === 'juliaca' ? innerHeight * .18 : -72), behavior: 'instant' })
      }, id)
      await page.waitForTimeout(1000)
      if (id === 'metales') await page.getByRole('button', { name: 'Lagunillas', exact: true }).click()
      await page.screenshot({ path: `${output}/${name}-${id}.png` })
    }
    await page.getByRole('button', { name: 'Índice', exact: true }).click()
    await page.screenshot({ path: `${output}/${name}-indice.png` })
    await page.keyboard.press('Escape')
    await page.getByRole('button', { name: 'Lectura simple', exact: true }).click()
    await page.evaluate(() => window.scrollTo({ top: document.getElementById('juliaca').getBoundingClientRect().top + scrollY - 72, behavior: 'instant' }))
    await page.waitForTimeout(300)
    await page.screenshot({ path: `${output}/${name}-lectura.png` })
    console.log(`${name}:`, JSON.stringify({ errors, overflow: await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), pageHeight: await page.evaluate(() => document.documentElement.scrollHeight) }))
    await page.close()
  }
} finally {
  await browser.close()
  server.kill()
}
