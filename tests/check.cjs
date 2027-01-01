const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");
async function main() {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(
      pathToFileURL(path.resolve(__dirname, "../index.html")).href,
    );
    let total = 0;
    for (const width of [320, 390, 560, 561, 768, 851, 1440]) {
      await page.setViewportSize({ width, height: width < 400 ? 710 : 900 });
      for (const night of [false, true])
        for (const solid of [false, true])
          for (const prism of [false, true]) {
            await page.locator(night ? "#night" : "#day").click();
            for (const [id, on] of Object.entries({ solid, prism })) {
              const button = page.locator("#" + id);
              if (
                ((await button.getAttribute("aria-checked")) === "true") !==
                on
              )
                await button.click();
            }
            const issues = await page.evaluate(
              ({ night, prism, solid }) => {
                let result = [];
                for (const [name, on] of Object.entries({
                  night,
                  prism,
                  solid,
                }))
                  if (document.body.classList.contains(name) !== on)
                    result.push(name);
                const primary = night
                  ? "rgb(135, 87, 128)"
                  : "rgb(255, 211, 64)";
                const selected = prism
                  ? night
                    ? "rgb(112, 94, 170)"
                    : "rgb(230, 222, 255)"
                  : night
                    ? "rgb(72, 104, 172)"
                    : "rgb(158, 223, 255)";
                if (document.body.scrollWidth > innerWidth)
                  result.push("overflow");
                for (const toggle of document.querySelectorAll(
                  '[role="switch"]',
                )) {
                  const bounds = toggle.getBoundingClientRect();
                  if (
                    bounds.left < 0 ||
                    bounds.right > innerWidth ||
                    toggle.scrollWidth > toggle.clientWidth + 1 ||
                    toggle.getAttribute("aria-checked") !==
                      String(document.body.classList.contains(toggle.id))
                  )
                    result.push(toggle.id);
                }
                for (const row of document.querySelectorAll(".row")) {
                  row.click();
                  if (
                    document.querySelectorAll(".row[aria-pressed=true]")
                      .length !== 1 ||
                    !row.querySelector(".is-current") ||
                    !document
                      .querySelector("#note")
                      .textContent.includes(row.querySelector("b").textContent)
                  )
                    result.push("selection");
                  for (const item of document.querySelectorAll(".ba-tile")) {
                    const box = item.getBoundingClientRect();
                    const face = getComputedStyle(item, "::before");
                    if (
                      box.x < 0 ||
                      box.right > innerWidth + 0.5 ||
                      item.scrollWidth > item.clientWidth + 1
                    )
                      result.push("fit " + item.textContent);
                    if (
                      face.transform !== "none" ||
                      getComputedStyle(item).borderTopWidth !== "0px"
                    )
                      result.push("geometry");
                    if (
                      item.matches(".is-current,.primary[aria-pressed=true]")
                    ) {
                      const expected = item.matches(".primary")
                        ? primary
                        : selected;
                      if (
                        face.backgroundColor !== expected ||
                        face.boxShadow !== "none" ||
                        face.opacity !== "1"
                      )
                        result.push("solid face " + face.backgroundColor);
                    }
                  }
                }
                if (document.querySelector(".ba-particle"))
                  result.push("reduced motion");
                return result;
              },
              { night, prism, solid },
            );
            assert.deepEqual(
              issues,
              [],
              JSON.stringify({ width, night, solid, prism, issues }),
            );
            total++;
          }
    }
    await page.locator("#day").focus();
    await page.keyboard.press("Enter");
    assert.equal(
      await page.locator("#day").getAttribute("aria-pressed"),
      "true",
    );
    const toggle = page.getByRole("switch", { name: "流彩强调" });
    await toggle.focus();
    await page.keyboard.press("Space");
    assert.equal(await toggle.getAttribute("aria-checked"), "false");
    assert.equal(
      await page.locator("#day").getAttribute("aria-pressed"),
      "true",
    );
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.waitForFunction(
      () => !matchMedia("(prefers-reduced-motion: reduce)").matches,
    );
    await page.mouse.click(750, 350);
    assert.deepEqual(errors, []);
    assert.ok((await page.locator(".ba-particle").count()) >= 7);
    await page
      .locator(".ba-particle")
      .first()
      .waitFor({ state: "detached", timeout: 2000 });
    await page.waitForFunction(
      () => !document.querySelector(".ba-particle"),
      null,
      { timeout: 2000 },
    );
    assert.deepEqual(errors, []);
    console.log(
      total +
        " layouts passed. Keyboard, reduced motion and particle cleanup passed.",
    );
  } finally {
    await browser.close();
  }
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
