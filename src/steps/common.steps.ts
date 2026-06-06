import { Given } from "@cucumber/cucumber";
import { CustomWorld } from "../support/world";

Given("the user is on the ParaBank homepage", async function (this: CustomWorld) {
  await this.homePage.goto();
  console.log("  → Navigated to ParaBank homepage");
});
