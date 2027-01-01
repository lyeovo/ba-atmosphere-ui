const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");
const { pathToFileURL } = require("node:url");
const path = require("node:path");

async function checkEmbedding(browser, root) {
  const page = await browser.newPage({ reducedMotion: "no-preference" });
  await page.setContent(`
    <style>button.host:disabled { opacity: 0.8 } button.host:focus-visible {outline: 1px solid red}</style>
    <div class="ba-theme night prism" data-ba-feedback="click">
      <button class="host">宿主按钮</button><button class="host" disabled>不可用</button>
      <span class="ba-tile is-current" id="outer">流彩</span>
      <button class="ba-tile primary slice layered" id="command">提交</button>
      <div class="ba-theme ba-panel">
        <button class="ba-tile primary slice layered" id="nested">保存</button>
        <span class="ba-tile is-current" id="inner">当前项</span>
        <input aria-label="搜索">
      </div>
    </div>`);
  await page.addStyleTag({ path: path.join(root, "assets/atmosphere.css") });
  for (let i = 0; i < 2; i++)
    await page.addScriptTag({ path: path.join(root, "assets/feedback.js") });
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.activeElement).outlineWidth,
    ),
    "1px",
  );
  assert.equal(
    await page
      .locator(".host:disabled")
      .evaluate((el) => getComputedStyle(el).opacity),
    "0.8",
  );
  await page.keyboard.press("Tab");
  assert.equal(
    await page.evaluate(
      () => getComputedStyle(document.activeElement).outlineWidth,
    ),
    "3px",
  );
  const face = (id) =>
    page.locator(id).evaluate((el) => {
      const css = getComputedStyle(el, "::before");
      return [css.backgroundColor, css.transform !== "none", css.boxShadow];
    });
  assert.equal((await face("#outer"))[0], "rgb(101, 86, 156)");
  assert.equal((await face("#inner"))[0], "rgb(165, 232, 255)");
  assert.equal((await face("#command"))[1], true);
  const [gold, sliced, shadow] = await face("#nested");
  assert.equal(gold, "rgb(255, 220, 33)");
  assert.equal(sliced, false);
  assert.ok(shadow.includes("255, 189, 32"));
  await page.click("input");
  assert.equal(await page.locator(".ba-particle").count(), 0);
  const count = await page.locator("#nested").evaluate((button) => {
    button.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, isPrimary: true }),
    );
    return document.querySelectorAll(".ba-particle").length;
  });
  assert.equal(count, 7, "one effect even when the script is loaded twice");
  await page.close();
}

async function main() {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "chrome",
  });
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    const sample = process.argv[2] || path.resolve(__dirname, "../index.html");
    await page.goto(pathToFileURL(sample).href);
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
                  ? "rgb(101, 86, 156)"
                  : "rgb(255, 220, 33)";
                const selected = prism
                  ? night
                    ? "rgb(101, 86, 156)"
                    : "rgb(230, 222, 255)"
                  : night
                    ? "rgb(57, 102, 164)"
                    : "rgb(165, 232, 255)";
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
                        !face.boxShadow.includes("0px 3px 0px") ||
                        !face.backgroundImage.includes("linear-gradient") ||
                        face.opacity !== "1"
                      )
                        result.push("layered face " + face.backgroundColor);
                      if (
                        !night &&
                        !prism &&
                        item.matches(".is-current") &&
                        !face.boxShadow.includes("255, 211, 64")
                      )
                        result.push("missing gold selection base");
                    } else if (
                      face.boxShadow !== "none" ||
                      face.backgroundImage !== "none"
                    ) {
                      result.push("inactive control has decoration");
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
    for (const control of [
      page.locator("#day"),
      page.locator(".row[aria-pressed=true]"),
    ]) {
      const tile = control.locator(".is-current");
      const face = (await tile.count()) ? tile : control;
      const shadow = () =>
        face.evaluate((el) => getComputedStyle(el, "::before").boxShadow);
      await control.hover();
      const resting = await shadow();
      assert.notEqual(resting, "none");
      await page.mouse.down();
      assert.equal(await shadow(), "none");
      await page.mouse.up();
      assert.equal(await shadow(), resting);
    }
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
    await checkEmbedding(browser, path.dirname(path.resolve(sample)));
    console.log(
      "Host buttons, nested themes, standalone controls and feedback passed.",
    );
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
