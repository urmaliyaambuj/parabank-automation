import { setWorldConstructor, World, IWorldOptions } from "@cucumber/cucumber";
import { Browser, BrowserContext, Page, chromium } from "playwright";
import { config } from "./config";
import { HomePage } from "../pages/HomePage";
import { RegisterPage } from "../pages/RegisterPage";
import { DashboardPage } from "../pages/DashboardPage";
import { UserData } from "../fixtures/testData";

export interface ICustomWorld extends World {
  browser: Browser;
  context: BrowserContext;
  page: Page;
  homePage: HomePage;
  registerPage: RegisterPage;
  dashboardPage: DashboardPage;
  registeredUser: UserData | null;
  accountBalance: string;
}

export class CustomWorld extends World implements ICustomWorld {
  browser!: Browser;
  context!: BrowserContext;
  page!: Page;
  homePage!: HomePage;
  registerPage!: RegisterPage;
  dashboardPage!: DashboardPage;
  registeredUser: UserData | null = null;
  accountBalance: string = "";

  constructor(options: IWorldOptions) {
    super(options);
  }

  async init(): Promise<void> {
    this.browser = await chromium.launch({
      headless: config.headless,
      slowMo: config.slowMo,
    });

    this.context = await this.browser.newContext({
      viewport: config.viewport,
      ignoreHTTPSErrors: true,
    });

    this.page = await this.context.newPage();

    // Initialise all page objects
    this.homePage      = new HomePage(this.page);
    this.registerPage  = new RegisterPage(this.page);
    this.dashboardPage = new DashboardPage(this.page);
  }

  async teardown(): Promise<void> {
    await this.context?.close();
    await this.browser?.close();
  }
}

setWorldConstructor(CustomWorld);
