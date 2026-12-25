import { chromium } from '@playwright/test'
import { mkdir } from 'node:fs/promises'
import { spawn } from 'node:child_process'
import { resolve } from 'node:path'

const output = resolve('.impeccable/reference')
await mkdir(output, { recursive: true })
const server = spawn(process.execPath, ['../especial-titicaca/node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '4174'], { cwd: resolve('../especial-titicaca'), stdio: 'ignore' })
let browser
try {
  browser = await chromium.launch({ channel: 'msedge', headless: true })
  for (const [name, viewport] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 390, height: 844 }]]) {
    const page = await browser.newPage({ viewport })
    try {
      await page.goto('https://www.nationalgeographic.com/into-the-amazon/', { waitUntil: 'domcontentloaded', timeout: 45000 })
      await page.waitForTimeout(7000)
      console.log(`Referencia ${name}:`, (await page.locator('body').innerText()).slice(0, 3000))
      await page.screenshot({ path: `${output}/natgeo-${name}.png` })
      await page.mouse.wheel(0, 1800)
      await page.waitForTimeout(2000)
      await page.screenshot({ path: `${output}/natgeo-${name}-scroll.png` })
    } catch (error) { console.log(`Referencia ${name}: ${error.message}`) }
    await page.goto('http://127.0.0.1:4174', { waitUntil: 'domcontentloaded' })
    await page.waitForTimeout(3000)
    await page.screenshot({ path: `${output}/original-${name}.png` })
    await page.evaluate(() => document.getElementById('juliaca').scrollIntoView())
    await page.waitForTimeout(2000)
    await page.screenshot({ path: `${output}/original-${name}-juliaca.png` })
    console.log(`Origen ${name}:`, await page.title())
    await page.close()
  }
} finally {
  await browser?.close()
  server.kill()
}
