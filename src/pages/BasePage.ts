import { Page, Locator } from "playwright";
import { config } from "../support/config";

/**
 * BasePage: Common methods shared across all page objects.
 * All POMs extend this class.
 */
export class BasePage {
  readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigateTo(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: "domcontentloaded", timeout: config.timeout });
  }

  async getTitle(): Promise<string> {
    return this.page.title();
  }

  async getCurrentUrl(): Promise<string> {
    return this.page.url();
  }

  async waitForElement(locator: Locator, timeout = config.timeout): Promise<void> {
    await locator.waitFor({ state: "visible", timeout });
  }

  async takeScreenshot(name: string): Promise<void> {
    await this.page.screenshot({
      path: `${config.screenshotsDir}/${name}_${Date.now()}.png`,
      fullPage: true,
    });
  }

  async isElementVisible(locator: Locator): Promise<boolean> {
    try {
      await locator.waitFor({ state: "visible", timeout: 5000 });
      return true;
    } catch {
      return false;
    }
  }
}
