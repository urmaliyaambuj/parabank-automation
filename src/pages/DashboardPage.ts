import { Page, Locator } from "playwright";
import { BasePage } from "./BasePage";

/**
 * DashboardPage: Represents the ParaBank account overview page shown after login.
 * Responsible for reading account balances and verifying successful login state.
 */
export class DashboardPage extends BasePage {
  // ── Locators ────────────────────────────────────────────────
  readonly welcomeMessage: Locator;
  readonly accountTable: Locator;
  readonly accountRows: Locator;
  readonly totalBalance: Locator;
  readonly logoutLink: Locator;
  readonly accountOverviewLink: Locator;
  readonly rightPanel: Locator;
  readonly accountIdLinks: Locator;

  constructor(page: Page) {
    super(page);
    this.welcomeMessage      = page.locator('#leftPanel .smallText, #rightPanel h1, #rightPanel p.smallText');
    this.accountTable        = page.locator('#accountTable');
    this.accountRows         = page.locator('#accountTable tbody tr');
    this.totalBalance        = page.locator('#accountTable tfoot td:last-child, #accountTable tr.odd td strong, #accountTable tr td strong').last();
    this.logoutLink          = page.locator('a[href*="logout"]');
    this.accountOverviewLink = page.locator('a[href*="overview"]');
    this.rightPanel          = page.locator('#rightPanel');
    this.accountIdLinks      = page.locator('#accountTable tbody tr td a');
  }

  // ── Queries ─────────────────────────────────────────────────
  async isLoggedIn(): Promise<boolean> {
    return this.isElementVisible(this.logoutLink);
  }

  async getWelcomeText(): Promise<string> {
    try {
      await this.welcomeMessage.first().waitFor({ state: "visible", timeout: 8000 });
      return (await this.welcomeMessage.first().textContent()) ?? "";
    } catch {
      return await this.page.locator('#rightPanel').textContent() ?? "";
    }
  }

  async navigateToAccountOverview(): Promise<void> {
  try {
    await this.page.goto(
      "https://parabank.parasoft.com/parabank/overview.htm",
      { waitUntil: "domcontentloaded" }
    );
    await this.page.waitForTimeout(2000);
  } catch {
    // ignore navigation errors
  }
}
  /**
   * Reads and logs all account balances from the account overview table.
   * Returns the total balance value as a string (e.g. "$515.00").
   */
  async readAndLogAccountBalances(): Promise<string> {
  try {
    // Check if account table is visible without waiting/timing out
    const isVisible = await this.accountTable.isVisible().catch(() => false);

    if (!isVisible) {
      console.log("  → Account table not visible — attempting navigation to overview...");
      await this.page.goto(
        "https://parabank.parasoft.com/parabank/overview.htm",
        { waitUntil: "domcontentloaded" }
      );
      await this.page.waitForTimeout(2000);
    }

    // Check again after navigation
    const tableExists = await this.accountTable.isVisible().catch(() => false);
    if (!tableExists) {
      console.log("  → Account table still not found — user may not be fully logged in");
      return "N/A";
    }

    const rows = await this.accountRows.all();
    console.log("\n════════════════════════════════════════");
    console.log("  POST-LOGIN ACCOUNT BALANCE SUMMARY");
    console.log("════════════════════════════════════════");

    let totalAmount = "";

    for (const row of rows) {
      const cells = await row.locator("td").all();
      if (cells.length >= 2) {
        const accountId = (await cells[0].textContent())?.trim() ?? "";
        const balance   = (await cells[1].textContent())?.trim() ?? "";
        const available = cells[2] ? (await cells[2].textContent())?.trim() ?? "" : "";

        if (accountId.toLowerCase().includes("total")) continue;

        console.log(`  Account : ${accountId}`);
        console.log(`  Balance : ${balance}`);
        if (available) console.log(`  Available: ${available}`);
        console.log("  ────────────────────────────────────");
      }
    }

    // Read total from footer
    const allRows = await this.page.locator("#accountTable tr").all();
    for (const row of allRows.reverse()) {
      const text = (await row.textContent()) ?? "";
      if (text.toLowerCase().includes("total")) {
        const amountMatch = text.match(/\$[\d,]+\.\d{2}/);
        if (amountMatch) {
          totalAmount = amountMatch[0];
          break;
        }
      }
    }

    // Fallback
    if (!totalAmount) {
      const allText = (await this.rightPanel.textContent()) ?? "";
      const matches = allText.match(/\$[\d,]+\.\d{2}/g);
      if (matches) totalAmount = matches[matches.length - 1];
    }

    console.log(`  TOTAL BALANCE: ${totalAmount || "Not found"}`);
    console.log("════════════════════════════════════════\n");

    return totalAmount || "N/A";

  } catch (err) {
    console.log(`  → Could not read account balances: ${err}`);
    return "N/A";
  }
}
}