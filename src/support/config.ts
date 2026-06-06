export const config = {
  baseUrl: "https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC",
  registerUrl: "https://parabank.parasoft.com/parabank/register.htm",
  loginUrl: "https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC",
  headless: process.env.HEADLESS !== "false",
  slowMo: process.env.SLOW_MO ? parseInt(process.env.SLOW_MO) : 0,
  timeout: 30000,
  viewport: { width: 1280, height: 720 },
  screenshotsDir: "screenshots",
  reportsDir: "reports",
};
