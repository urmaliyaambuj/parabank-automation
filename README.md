# 🏦 ParaBank Automation Suite

**Incubyte Assessment | Test Craftsperson / Automation – II**

Playwright + TypeScript + Cucumber (BDD) + Page Object Model (POM) automation for the ParaBank sign-up and sign-in flow.

---

## 📌 Assignment Objective

> Automate creating an account on [ParaBank](https://parabank.parasoft.com/parabank/index.htm?ConnType=JDBC) and signing in with that account. After signing in, log/print the amount displayed on the page post-login.

---

## 🏗️ Project Structure

```
parabank-automation/
├── features/                        # Gherkin BDD feature files
│   ├── signup.feature               # Registration scenarios
│   └── login.feature                # Login + balance logging scenarios
│
├── src/
│   ├── pages/                       # Page Object Models (POM)
│   │   ├── BasePage.ts              # Shared base methods
│   │   ├── HomePage.ts              # Login page interactions
│   │   ├── RegisterPage.ts          # Registration form interactions
│   │   └── DashboardPage.ts         # Post-login dashboard & balance reader
│   │
│   ├── steps/                       # Cucumber step definitions
│   │   ├── common.steps.ts          # Shared steps (navigation)
│   │   ├── signup.steps.ts          # Registration step definitions
│   │   └── login.steps.ts           # Login + balance step definitions
│   │
│   ├── support/                     # Framework support files
│   │   ├── world.ts                 # Cucumber World (browser context + page objects)
│   │   ├── hooks.ts                 # Before/After hooks + screenshot on failure
│   │   └── config.ts                # Environment configuration
│   │
│   └── fixtures/
│       └── testData.ts              # Dynamic test data generator
│
├── test-cases/
│   └── ParaBank_TestCases_Incubyte.xlsx   # Test cases (Traditional + BDD)
│
├── screenshots/                     # Auto-captured on failure
├── reports/                         # HTML + JSON Cucumber reports
├── cucumber.json                    # Cucumber runner configuration
├── tsconfig.json                    # TypeScript configuration
└── package.json
```

---

## 🧪 What's Automated

| Scenario | Type | Feature File |
|---|---|---|
| Register new account with valid data | Positive | signup.feature |
| Register page accessible from homepage | Positive | signup.feature |
| Registration fails with blank fields | Negative | signup.feature |
| Registration fails with mismatched passwords | Negative | signup.feature |
| Registration fails with existing username | Negative | signup.feature |
| Login after registration + log balance | Positive (E2E) | login.feature |
| Login form visible on homepage | Positive | login.feature |
| Login fails with wrong password | Negative | login.feature |
| Login fails with blank credentials | Negative | login.feature |
| Login fails with non-existent username | Negative | login.feature |

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js >= 18
- npm >= 9

### Install dependencies

```bash
npm install
npx playwright install chromium
```

---

## ▶️ Running Tests

### Run all tests (headless)
```bash
npm test
```

### Run with browser visible
```bash
npm run test:headed
```

### Run only smoke tests
```bash
npm test -- --tags @smoke
```

### Run only signup tests
```bash
npm test -- --tags @signup
```

### Run only login tests
```bash
npm test -- --tags @login
```

### Run only positive tests
```bash
npm test -- --tags @positive
```

### Run only negative tests
```bash
npm test -- --tags @negative
```

---

## 📊 Reports

After running tests, an HTML report is generated at:

```
reports/cucumber-report.html
```

Open it in any browser to view step-by-step results, screenshots on failures, and execution summary.

---

## 🖥️ Sample Console Output (Post-Login Balance)

```
════════════════════════════════════════
  POST-LOGIN ACCOUNT BALANCE SUMMARY
════════════════════════════════════════
  Account : 13344
  Balance : $515.00
  Available: $515.00
  ────────────────────────────────────
  TOTAL BALANCE: $515.00
════════════════════════════════════════
```

---

## 🏛️ Architecture

### BDD (Behavior-Driven Development)
- Feature files written in **Gherkin** (Given / When / Then)
- Scenarios cover both positive and negative paths
- Tags (`@smoke`, `@positive`, `@negative`, `@e2e`) allow selective execution

### POM (Page Object Model)
- `BasePage` — shared browser utilities (navigate, screenshot, wait)
- `HomePage` — login form interactions
- `RegisterPage` — registration form field filling and submission
- `DashboardPage` — reads and logs post-login account balance

### Cucumber World
- Single shared `CustomWorld` holds browser, context, page, and all page objects
- Keeps steps clean and avoids global state

### Hooks
- `Before` — launches browser and initialises page objects
- `After` — captures screenshot on failure, attaches to Cucumber report, closes browser

---

## 👤 Author

**Ambuj Urmaliya**
QA Engineer | 3.8 years experience
Skills: Playwright · TypeScript · Manual Testing · BDD · API Testing · Agile/JIRA
