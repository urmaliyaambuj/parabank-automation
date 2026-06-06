import { Page, Locator } from "playwright";
import { BasePage } from "./BasePage";
import { config } from "../support/config";

/**
 * HomePage: Represents the ParaBank home/login page.
 * Handles login form interactions and navigation links.
 */
export class HomePage extends BasePage {
  // ── Locators ────────────────────────────────────────────────
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly registerLink: Locator;
  readonly errorMessage: Locator;
  readonly loginForm: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.locator('input[name="username"]').first();
    this.passwordInput = page.locator('input[name="password"]').first();
    this.loginButton   = page.locator('input[value="Log In"]');
    this.registerLink  = page.locator('a[href*="register"]');
    this.errorMessage  = page.locator('p.error, .error, #loginPanel .error');
    this.loginForm     = page.locator('#loginPanel');
  }

  // ── Actions ─────────────────────────────────────────────────
  async goto(): Promise<void> {
    await this.navigateTo(config.loginUrl);
    await this.waitForElement(this.loginButton);
  }

  async login(username: string, password: string): Promise<void> {
  await this.usernameInput.fill(username);
  await this.passwordInput.fill(password);
  await this.loginButton.click();
  await this.page.waitForLoadState("domcontentloaded");
  await this.page.waitForTimeout(1500);

  // If still on login page, retry once
  const urlAfter = this.page.url();
  if (urlAfter.includes("login.htm")) {
    console.log("  → Login redirect failed — retrying login...");
    await this.page.waitForTimeout(2000);
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
    await this.page.waitForLoadState("domcontentloaded");
    await this.page.waitForTimeout(1500);
  }
}

  async clickRegister(): Promise<void> {
    await this.registerLink.click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  async getErrorMessage(): Promise<string> {
    await this.waitForElement(this.errorMessage);
    return (await this.errorMessage.textContent()) ?? "";
  }

  async isLoginFormVisible(): Promise<boolean> {
    return this.isElementVisible(this.loginForm);
  }
}
