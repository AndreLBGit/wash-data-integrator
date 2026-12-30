/** Run with node --test test/row-menu.mjs from apps/ui with Chrome installed. */
import assert from "node:assert/strict"
import test from "node:test"
import { chromium } from "playwright-core"
import { createServer } from "vite"

test("keyboard opening skips disabled actions and Escape restores focus", async t => {
  const server = await createServer({ configFile: false, server: { host: "127.0.0.1", port: 0 } })
  t.after(() => server.close())
  await server.listen()
  const browser = await chromium.launch({ channel: "chrome", chromiumSandbox: true })
  t.after(() => browser.close())
  const page = await browser.newPage()
  await page.goto(server.resolvedUrls.local[0] + "test/row-menu.html")
  const trigger = page.getByRole("button", { name: "Actions" })
  await trigger.press("Enter", { timeout: 4000 })
  await page.getByRole("menu").waitFor()
  const focused = await page.locator(":focus").innerText()
  await page.keyboard.press("Escape")
  await page.getByRole("menu").waitFor({ state: "hidden" })
  assert.ok(await trigger.evaluate(el => el === document.activeElement))
  assert.equal(focused, "Rename")
})
