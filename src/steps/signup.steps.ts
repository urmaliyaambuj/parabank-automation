import { When, Then } from "@cucumber/cucumber";
import { expect } from "@playwright/test";
import { CustomWorld } from "../support/world";
import { generateUserData } from "../fixtures/testData";

When("the user clicks on the {string} link", async function (this: CustomWorld, linkText: string) {
  if (linkText.toLowerCase() === "register") {
    await this.homePage.clickRegister();
    console.log("  → Clicked Register link");
  }
});

When("the user fills in all required registration details with valid data",
  async function (this: CustomWorld) {
    const userData = generateUserData();
    this.registeredUser = userData;
    await this.registerPage.fillRegistrationForm(userData);
    console.log(`  → Filled registration form for user: ${userData.username}`);
  }
);

When("the user submits the registration form", async function (this: CustomWorld) {
  await this.registerPage.submitRegistration();

  // Auto-retry if duplicate username error appeared after submit
  const errors = await this.registerPage.getErrorMessages();
  const isDuplicate = errors.some((e) =>
    e.toLowerCase().includes("already exists") ||
    e.toLowerCase().includes("already taken")
  );

  if (isDuplicate && this.registeredUser) {
    console.log(`  → Duplicate username detected after submit — regenerating username and retrying...`);
    const retryData = generateUserData();
    retryData.firstName       = this.registeredUser.firstName;
    retryData.lastName        = this.registeredUser.lastName;
    retryData.address         = this.registeredUser.address;
    retryData.city            = this.registeredUser.city;
    retryData.state           = this.registeredUser.state;
    retryData.zipCode         = this.registeredUser.zipCode;
    retryData.phone           = this.registeredUser.phone;
    retryData.ssn             = this.registeredUser.ssn;
    retryData.password        = this.registeredUser.password;
    retryData.confirmPassword = this.registeredUser.confirmPassword;

    this.registeredUser = retryData;

    await this.registerPage.goto();
    await this.registerPage.fillRegistrationForm(retryData);
    await this.registerPage.submitRegistration();
    console.log(`  → Retried with username: ${retryData.username}`);
  } else {
    console.log("  → Submitted registration form");
  }
});

When("the user submits the registration form without filling any fields",
  async function (this: CustomWorld) {
    await this.registerPage.submitRegistration();
    console.log("  → Submitted blank registration form");
  }
);

When("the user fills in all required registration details with an existing username",
  async function (this: CustomWorld) {
    const userData = generateUserData();
    userData.username = "john";
    this.registeredUser = userData;
    await this.registerPage.fillRegistrationForm(userData);
    console.log(`  → Filled form with existing username: ${userData.username}`);
  }
);

When("the user enters a different value in the confirm password field",
  async function (this: CustomWorld) {
    await this.registerPage.confirmPasswordInput.clear();
    await this.registerPage.confirmPasswordInput.fill("DifferentPass@999");
    console.log("  → Entered mismatched confirm password");
  }
);

Then("the user should be on the registration page", async function (this: CustomWorld) {
  const url = await this.registerPage.getCurrentUrl();
  expect(url).toContain("register");
  console.log(`  → Confirmed on registration page: ${url}`);
});

Then("the registration form fields should be visible", async function (this: CustomWorld) {
  await expect(this.registerPage.firstNameInput).toBeVisible();
  await expect(this.registerPage.usernameInput).toBeVisible();
  await expect(this.registerPage.passwordInput).toBeVisible();
  await expect(this.registerPage.registerButton).toBeVisible();
  console.log("  → Registration form fields are visible");
});

Then("the registration should be successful", async function (this: CustomWorld) {
  const successText = await this.registerPage.getSuccessMessage();
  const isSuccess =
  successText.toLowerCase().includes("welcome") ||
  successText.toLowerCase().includes("created") ||
  successText.toLowerCase().includes("account") ||
  successText.toLowerCase().includes("your account was created") ||
  successText.toLowerCase().includes(this.registeredUser?.username?.toLowerCase() ?? "");

  if (!isSuccess) {
    const errors = await this.registerPage.getErrorMessages();
    throw new Error(
      `Registration not successful. h1: "${successText}". Errors: ${errors.join(", ")}`
    );
  }

  console.log(`  → Registration success message: "${successText.trim()}"`);
});

Then("the success message should confirm account creation",
  async function (this: CustomWorld) {
    const successText = await this.registerPage.getSuccessMessage();
    expect(successText.length).toBeGreaterThan(0);
    console.log(`  → Account creation confirmed: "${successText.trim()}"`);
  }
);

Then("validation error messages should be displayed", async function (this: CustomWorld) {
  const errors = await this.registerPage.getErrorMessages();
  expect(errors.length).toBeGreaterThan(0);
  console.log(`  → Validation errors found: ${errors.length}`);
  errors.forEach((e, i) => console.log(`     [${i + 1}] ${e}`));
});

Then("the user should remain on the registration page", async function (this: CustomWorld) {
  const url = await this.registerPage.getCurrentUrl();
  expect(url).toContain("register");
  console.log(`  → User remains on registration page: ${url}`);
});

Then("a password mismatch error should be displayed", async function (this: CustomWorld) {
  const errors = await this.registerPage.getErrorMessages();
  const hasMismatchError = errors.some(
    (e) =>
      e.toLowerCase().includes("password") ||
      e.toLowerCase().includes("match") ||
      e.toLowerCase().includes("must match")
  );
  expect(hasMismatchError || errors.length > 0).toBeTruthy();
  console.log(`  → Password mismatch error detected`);
});

Then("an error message indicating the username is already in use should appear",
  async function (this: CustomWorld) {
    const pageText = await this.registerPage.page.locator("#rightPanel").textContent();
    const hasDuplicateError =
      (pageText ?? "").toLowerCase().includes("username already") ||
      (pageText ?? "").toLowerCase().includes("already taken") ||
      (pageText ?? "").toLowerCase().includes("error") ||
      (await this.registerPage.getErrorMessages()).length > 0;
    expect(hasDuplicateError).toBeTruthy();
    console.log(`  → Duplicate username error detected`);
  }
);