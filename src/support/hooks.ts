import { Before, After, BeforeAll, AfterAll, Status, setDefaultTimeout } from "@cucumber/cucumber";
import { CustomWorld } from "./world";
import * as fs from "fs";
import { config } from "./config";
import { chromium } from "playwright";

setDefaultTimeout(90 * 1000);

BeforeAll(async function () {
  [config.screenshotsDir, config.reportsDir].forEach((dir) => {
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  });
  console.log("\n🚀 ParaBank Automation Suite — Starting...\n");

  // Initialise the ParaBank JDBC database ONCE before all tests.
  // Without this, the shared demo server's DB may be uninitialised
  // causing all form POSTs to silently fail and reload the same page.
  console.log("  → Initialising ParaBank database (required for JDBC mode)...");
  try {
    const browser = await chromium.launch({ headless: true });
    const page = await (await browser.newContext()).newPage();
    const res = await page.request.get(
      "https://parabank.parasoft.com/parabank/services/bank/initializeDB"
    ).catch(() => null);
    console.log(`  → DB init status: ${res ? res.status() : "unreachable"}`);
    await browser.close();
  } catch (e) {
    console.warn("  ⚠️  DB init failed (proceeding anyway):", e);
  }
});

AfterAll(async function () {
  console.log("\n✅ ParaBank Automation Suite — Complete.\n");
});

Before(async function (this: CustomWorld) {
  await this.init();
});

After(async function (this: CustomWorld, scenario) {
  if (scenario.result?.status === Status.FAILED) {
    const scenarioName = scenario.pickle.name.replace(/\s+/g, "_").toLowerCase();
    const screenshotPath = `${config.screenshotsDir}/FAILED_${scenarioName}_${Date.now()}.png`;
    try {
      const screenshot = await this.page.screenshot({ fullPage: true });
      await this.attach(screenshot, "image/png");
      fs.writeFileSync(screenshotPath, screenshot);
      console.log(`\n📸 Failure screenshot saved: ${screenshotPath}`);
    } catch (err) {
      console.warn("⚠️  Could not capture failure screenshot:", err);
    }
  }
  await this.teardown();
});