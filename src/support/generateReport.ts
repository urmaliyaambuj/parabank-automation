/**
 * generateReport.ts
 * Generates a rich multi-cucumber HTML report from the JSON output.
 * Run via: npm run report:generate (after npm test)
 */
import * as path from "path";
// eslint-disable-next-line @typescript-eslint/no-var-requires
const reporter = require("multiple-cucumber-html-reporter");

reporter.generate({
  jsonDir: path.join(__dirname, "../../reports"),
  reportPath: path.join(__dirname, "../../reports/html"),
  metadata: {
    browser: { name: "chrome", version: "latest" },
    device: "Local Test Machine",
    platform: { name: "ubuntu", version: "22.04" },
  },
  customData: {
    title: "ParaBank Automation – Incubyte Assessment",
    data: [
      { label: "Project", value: "ParaBank Sign Up & Sign In Flow" },
      { label: "Framework", value: "Playwright + TypeScript + Cucumber BDD + POM" },
      { label: "Prepared By", value: "Ambuj Urmaliya" },
      { label: "Role", value: "Test Craftsperson / Automation – II" },
      { label: "Execution Date", value: new Date().toDateString() },
    ],
  },
});

console.log("✅ HTML report generated at: reports/html/index.html");
