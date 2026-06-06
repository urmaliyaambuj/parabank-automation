import { Page, Locator } from "playwright";
import { BasePage } from "./BasePage";
import { UserData } from "../fixtures/testData";
import { config } from "../support/config";

export class RegisterPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly addressInput: Locator;
  readonly cityInput: Locator;
  readonly stateInput: Locator;
  readonly zipCodeInput: Locator;
  readonly phoneInput: Locator;
  readonly ssnInput: Locator;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly confirmPasswordInput: Locator;
  readonly registerButton: Locator;
  readonly successMessage: Locator;
  readonly errorMessages: Locator;
  readonly pageHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput       = page.locator('input[id="customer.firstName"]');
    this.lastNameInput        = page.locator('input[id="customer.lastName"]');
    this.addressInput         = page.locator('input[id="customer.address.street"]');
    this.cityInput            = page.locator('input[id="customer.address.city"]');
    this.stateInput           = page.locator('input[id="customer.address.state"]');
    this.zipCodeInput         = page.locator('input[id="customer.address.zipCode"]');
    this.phoneInput           = page.locator('input[id="customer.phoneNumber"]');
    this.ssnInput             = page.locator('input[id="customer.ssn"]');
    this.usernameInput        = page.locator('input[id="customer.username"]');
    this.passwordInput        = page.locator('input[id="customer.password"]');
    this.confirmPasswordInput = page.locator('input[id="repeatedPassword"]');
    this.registerButton       = page.locator('input[value="Register"]');
    this.successMessage       = page.locator('#rightPanel h1.title');
    this.errorMessages        = page.locator('span.error');
    this.pageHeader           = page.locator('#rightPanel h1.title');
  }

  async goto(): Promise<void> {
    await this.navigateTo(config.registerUrl);
    await this.waitForElement(this.firstNameInput);
  }

  async fillRegistrationForm(userData: UserData): Promise<void> {
    await this.firstNameInput.fill(userData.firstName);
    await this.lastNameInput.fill(userData.lastName);
    await this.addressInput.fill(userData.address);
    await this.cityInput.fill(userData.city);
    await this.stateInput.fill(userData.state);
    await this.zipCodeInput.fill(userData.zipCode);
    await this.phoneInput.fill(userData.phone);
    await this.ssnInput.fill(userData.ssn);
    await this.usernameInput.fill(userData.username);
    await this.passwordInput.fill(userData.password);
    await this.confirmPasswordInput.fill(userData.confirmPassword);
  }

  async submitRegistration(): Promise<void> {
    await this.registerButton.click();
    await this.page.waitForLoadState("domcontentloaded");
  }

  async registerUser(userData: UserData): Promise<UserData> {
    await this.fillRegistrationForm(userData);
    await this.submitRegistration();

    let attempts = 1;
    const maxAttempts = 5;
    let currentUser: UserData = userData;

    while (attempts < maxAttempts) {
      const errors = await this.getErrorMessages();
      const isDuplicate = errors.some(
        (e) =>
          e.toLowerCase().includes("already exists") ||
          e.toLowerCase().includes("already taken")
      );

      if (!isDuplicate) break;

      attempts++;
      console.log(`  → Attempt ${attempts}: previous username existed — generating fresh credentials...`);

      const ts = Date.now();
      const rand = Math.random().toString(16).slice(2, 10);
      const ssn = String(Math.floor(100000000 + Math.random() * 900000000));

      const retryData: UserData = {
        firstName:       "Test",
        lastName:        "User",
        address:         String(Math.floor(Math.random() * 9999) + 1) + " QA Street",
        city:            "Pune",
        state:           "Maharashtra",
        zipCode:         "411001",
        phone:           "9876543210",
        ssn:             ssn,
        username:        `au_${ts}_${rand}`,
        password:        "Test@12345",
        confirmPassword: "Test@12345",
      };

      await this.goto();
      await this.fillRegistrationForm(retryData);
      await this.submitRegistration();
      currentUser = retryData;
    }

    return currentUser;
  }

  async getSuccessMessage(): Promise<string> {
  await this.page.waitForTimeout(1000);
  // Read entire rightPanel — works regardless of exact element ParaBank renders
  try {
    const panel = await this.page.locator('#rightPanel').textContent({ timeout: 5000 });
    return panel ?? "";
  } catch {
    return "";
  }
}

  async isRegistrationSuccessful(): Promise<boolean> {
    const text = await this.getSuccessMessage();
    return (
      text.toLowerCase().includes("welcome") ||
      text.toLowerCase().includes("created") ||
      text.toLowerCase().includes("account")
    );
  }

  async getErrorMessages(): Promise<string[]> {
    const errors = await this.errorMessages.all();
    return Promise.all(errors.map((e) => e.textContent().then((t) => t ?? "")));
  }

  async isFieldErrorVisible(fieldId: string): Promise<boolean> {
    const errorLocator = this.page.locator(`#${fieldId}-error, [id="${fieldId}.errors"]`);
    return this.isElementVisible(errorLocator);
  }
}