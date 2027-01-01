const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const path = require("node:path");
const { pathToFileURL } = require("node:url");
const fs = require("node:fs");
async function check() {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  try {
    const root = process.argv[2] || path.join(__dirname, "..");
    const page = await browser.newPage({ acceptDownloads: true });
    page.setDefaultTimeout(5000);
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("requestfailed", (r) => errors.push(r.url()));
    page.on("request", (r) => {
      if (/^https?:/.test(r.url())) errors.push(r.url());
    });
    const open = (file) =>
      page.goto(
        pathToFileURL(path.resolve(root, "examples", file + ".html")).href,
      );
    for (const file of ["index", "control", "club", "orbit"]) {
      await open(file);
      for (const width of [
        320, 360, 390, 590, 591, 768, 810, 811, 940, 941, 1024, 1150, 1151,
        1366, 1440, 1920,
      ]) {
        await page.setViewportSize({ width, height: width < 600 ? 844 : 900 });
        const result = await page.evaluate(() => {
          const failures = [];
          const badge = document.querySelector(".signature");
          if (badge) {
            const status = document
              .querySelector("#flight-state")
              .getBoundingClientRect();
            if (
              status.left <= badge.getBoundingClientRect().right ||
              status.right > innerWidth
            )
              failures.push("overlapping flight status");
          }
          if (document.documentElement.scrollWidth > innerWidth)
            failures.push("page");
          for (const el of document.querySelectorAll(
            "button,h1,h2,figure,input,img",
          )) {
            const r = el.getBoundingClientRect();
            if (r.left < -0.5 || r.right > innerWidth + 0.5)
              failures.push(el.innerText);
          }
          for (const el of document.querySelectorAll(".stop")) {
            const r = el.getBoundingClientRect();
            if (
              !el.contains(document.elementFromPoint(r.left + 18, r.top + 18))
            )
              failures.push("covered station");
          }
          return failures;
        });
        assert.deepEqual(result, [], file + " " + width + " " + result);
      }
      if (file === "index") {
        assert.equal(await page.locator("article").count(), 3);
        assert.equal(
          await page.evaluate(() =>
            [...document.images].every((img) => img.naturalWidth > 0),
          ),
          true,
        );
      }
      if (file === "control") {
        assert.equal(await page.locator("#overshoot").innerText(), "34.6%");
        assert.equal(await page.locator("#peak").innerText(), "0.92 s");
        await page.click("#pin");
        await page.locator("nav button").nth(1).click();
        assert.equal(await page.locator("#overshoot").innerText(), "0.0%");
        assert.equal(await page.locator("#key").isVisible(), true);
        await page.locator("nav button").nth(2).click();
        assert.equal(await page.locator("#peak").innerText(), "—");
        await page.locator("#w").press("End");
        assert.equal(await page.locator("#w").inputValue(), "8");
        assert.ok(!(await page.locator("#plot").innerHTML()).includes("NaN"));
        await page.click("#reset");
        assert.equal(await page.locator("#key").isVisible(), false);
        await page.click("header a");
        assert.ok(await page.locator("#math p").first().isVisible());
      }
      if (file === "club") {
        for (let i = 0; i < 3; i++) {
          await page.locator(".slot").nth(i).click();
          assert.equal(
            await page.locator("#title").innerText(),
            await page.locator(".slot b").nth(i).innerText(),
          );
          assert.equal(await page.locator("#num").innerText(), "0" + (i + 1));
          const [d] = await Promise.all([
            page.waitForEvent("download"),
            page.click("#save"),
          ]);
          const png = fs.readFileSync(await d.path());
          assert.equal(png.readUInt32BE(16), 1200);
          assert.equal(png.readUInt32BE(20), 540);
        }
      }
      if (file === "orbit") {
        const state = page.locator("#flight-note");
        assert.equal(await state.innerText(), "待命");
        assert.equal(
          await page.locator(".scene .active").getAttribute("id"),
          "port-B",
        );
        await page.click("#launch");
        await page.locator('#parcel[visibility="visible"]').waitFor();
        assert.equal(await state.innerText(), "飞往 B 站");
        await page.click("#reset");
        assert.equal(await state.innerText(), "待命");
        assert.match(await page.locator("#count").innerText(), /0 \/ 4/);
        await page.click("#launch");
        await page.waitForFunction(() =>
          document.querySelector("#count").innerText.includes("1 / 4"),
        );
        await page.click("#reset");
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.setViewportSize({ width: 390, height: 844 });
        for (let i = 0; i < 4; i++) {
          await page.locator(".stop").nth(i).click();
          const scene = page.locator(".scene .active");
          assert.equal(await scene.getAttribute("id"), "port-" + "ABCD"[i]);
          assert.ok(await scene.isVisible());
          assert.equal(
            await page.locator("#station").innerText(),
            ["潮汐研究站", "北弦天文台", "白石中继塔", "南环植物园"][i],
          );
          await page.click("#launch");
          assert.equal(await page.locator("#launch").isDisabled(), true);
          assert.ok(
            (await page.locator("#count").innerText()).includes(i + 1 + " / 4"),
          );
        }
        assert.match(await page.locator("#message").innerText(), /全部物资/);
        assert.equal(await state.innerText(), "任务完成");
        await page.click("#reset");
        assert.equal(await state.innerText(), "待命");
      }
      console.log(file + " passed");
    }
    assert.deepEqual(errors, []);
  } finally {
    await browser.close();
  }
}
check().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
