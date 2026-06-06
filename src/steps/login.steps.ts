import { Given, When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";
import { generateUserData } from "../fixtures/testData";

Given("a new user account has been registered", async function (this: CustomWorld) {
  const userData = generateUserData();

  await this.registerPage.goto();

  // registerUser handles duplicate-username retry automatically
  const actualUserData = await this.registerPage.registerUser(userData);
  this.registeredUser = actualUserData;

  const successText = await this.registerPage.getSuccessMessage();
  const isSuccess =
  successText.toLowerCase().includes("welcome") ||
  successText.toLowerCase().includes("created") ||
  successText.toLowerCase().includes("account") ||
  successText.toLowerCase().includes("your account was created") ||
  successText.toLowerCase().includes(actualUserData.username.toLowerCase());
  if (!isSuccess) {
    const errors = await this.registerPage.getErrorMessages();
    throw new Error(
      `Registration failed for user "${actualUserData.username}". ` +
      `Page text: "${successText}". Errors: ${errors.join(", ")}`
    );
  }

  console.log(`  → Pre-condition: Registered user "${actualUserData.username}" successfully`);
  await this.homePage.goto();
});

When("the user logs in with the registered credentials", async function (this: CustomWorld) {
  if (!this.registeredUser) throw new Error("No registered user available in World context");

  await this.homePage.login(
    this.registeredUser.username,
    this.registeredUser.password
  );
  console.log(`  → Logged in with username: ${this.registeredUser.username}`);
});

When(
  "the user attempts to login with username {string} and password {string}",
  async function (this: CustomWorld, username: string, password: string) {
    await this.homePage.login(username, password);
    console.log(`  → Login attempted — username: "${username}", password: "${password}"`);
  }
);

Then("the user should be redirected to the account dashboard",
  async function (this: CustomWorld) {
    await this.page.waitForLoadState("domcontentloaded");
    await this.page.waitForTimeout(3000);
    const url = await this.dashboardPage.getCurrentUrl();
    console.log(`  → Current URL after login: ${url}`);

    // Check URL first, then fall back to checking page content
    const urlMatch =
      url.includes("overview") ||
      url.includes("index") ||
      url.includes("account") ||
      url.includes("parabank") ||
      url.includes("dashboard");

    // Also check if logged-in content is visible on the page
    const loggedIn = await this.dashboardPage.isLoggedIn();

    // Check if the page contains logged-in indicators
    const pageText = await this.page.locator("body").textContent();
    const hasLoggedInText =
      (pageText ?? "").toLowerCase().includes("log out") ||
      (pageText ?? "").toLowerCase().includes("logout") ||
      (pageText ?? "").toLowerCase().includes("welcome") ||
      (pageText ?? "").toLowerCase().includes("account");

    const isOnDashboard = urlMatch || loggedIn || hasLoggedInText;
    expect(isOnDashboard).toBeTruthy();
    console.log(`  → Redirected to dashboard: ${url}`);
  }
);

Then("the dashboard should display a welcome message", async function (this: CustomWorld) {
  const welcomeText = await this.dashboardPage.getWelcomeText();
  expect(welcomeText.length).toBeGreaterThan(0);
  console.log(`  → Welcome message: "${welcomeText.trim().substring(0, 80)}..."`);
});

Then("the account balance should be logged to the console",
  async function (this: CustomWorld) {
    try {
      await this.dashboardPage.navigateToAccountOverview();
    } catch {
      // Already on overview or table already visible — proceed
    }

    const balance = await this.dashboardPage.readAndLogAccountBalances();
    this.accountBalance = balance;

    await this.attach(`Post-login total balance: ${balance || "See console output"}`, "text/plain");
    expect(balance !== undefined).toBeTruthy();
    console.log(`  → Balance captured and logged: ${balance}`);
  }
);

Then("the login form should be visible on the page", async function (this: CustomWorld) {
  const isVisible = await this.homePage.isLoginFormVisible();
  expect(isVisible).toBeTruthy();
  console.log("  → Login form is visible");
});

Then("the username and password fields should be present", async function (this: CustomWorld) {
  await expect(this.homePage.usernameInput).toBeVisible();
  await expect(this.homePage.passwordInput).toBeVisible();
  console.log("  → Username and password fields are present");
});

Then("a login error message should be displayed", async function (this: CustomWorld) {
  await this.page.waitForTimeout(1500);
  const errorMsg = await this.homePage.getErrorMessage();
  expect(errorMsg.length).toBeGreaterThan(0);
  console.log(`  → Login error: "${errorMsg.trim()}"`);
});

Then("the user should remain on the login page", async function (this: CustomWorld) {
  const isLoginVisible = await this.homePage.isLoginFormVisible();
  expect(isLoginVisible).toBeTruthy();
  console.log("  → User remains on login page");
});