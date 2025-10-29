// from Equivalence Partitioning Software Testing
// put in journal how this failed. then chose next for pa 2
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ✅ Helper to run one operation
async function runTest(driver, steps, expected, description) {
  console.log(`\n▶ Running Test: ${description}`);

  // clear before each test
  await driver.findElement(By.css(".clear")).click();
  await sleep(500);

  // click buttons in sequence
  for (let step of steps) {
    await driver.findElement(step).click();
    await sleep(500);
  }

  // check result
  let display = await driver.wait(until.elementLocated(By.css(".display")), 2000);
  let result = await display.getText();

  if (result === expected) {
    console.log(`✅ Passed: Expected ${expected}, got ${result}`);
  } else {
    console.log(`❌ Failed: Expected ${expected}, got ${result}`);
  }
}

(async function calculatorTestSuite() {
  // Configure Brave
  let options = new chrome.Options();
  options.setChromeBinaryPath(
    "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe"
  );

  let driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();

  try {
    await driver.get("http://localhost:5173/");
    await sleep(1000);

    // -----------------------------
    // Operation Type - Valid
    // -----------------------------
    await runTest(
      driver,
      [By.xpath("//button[text()='2'"), By.css(".plus"), By.xpath("//button[text()='2']"), By.css(".equals")],
      "4",
      "Valid Operation (+)"
    );

    await runTest(
      driver,
      [By.xpath("//button[text()='9']"), By.css(".minus"), By.xpath("//button[text()='3']"), By.css(".equals")],
      "6",
      "Valid Operation (-)"
    );

    await runTest(
      driver,
      [By.xpath("//button[text()='4']"), By.css(".multi"), By.xpath("//button[text()='2']"), By.css(".equals")],
      "8",
      "Valid Operation (×)"
    );

    await runTest(
      driver,
      [By.xpath("//button[text()='8']"), By.css(".divide"), By.xpath("//button[text()='2']"), By.css(".equals")],
      "4",
      "Valid Operation (÷)"
    );

    // -----------------------------
    // Operation Type - Invalid
    // (unsupported: ^, %, √)
    // -----------------------------
    // Example: Try an invalid operator (not in UI, so we simulate typing error)
    await runTest(
      driver,
      [By.xpath("//button[text()='9']"), By.css(".equals")], // no valid operator = error
      "Error",
      "Invalid Operation (^ simulated)"
    );

    // -----------------------------
    // Result Type
    // -----------------------------
    await runTest(
      driver,
      [By.xpath("//button[text()='2']"), By.css(".plus"), By.xpath("//button[text()='2']"), By.css(".equals")],
      "4",
      "Positive Result"
    );

    await runTest(
      driver,
      [By.xpath("//button[text()='2']"), By.css(".minus"), By.xpath("//button[text()='4']"), By.css(".equals")],
      "-2",
      "Negative Result"
    );

    await runTest(
      driver,
      [By.xpath("//button[text()='5']"), By.css(".minus"), By.xpath("//button[text()='5']"), By.css(".equals")],
      "0",
      "Zero Result"
    );

    await runTest(
      driver,
      [By.xpath("//button[text()='2']"), By.css(".divide"), By.xpath("//button[text()='4']"), By.css(".equals")],
      "0.5",
      "Decimal Result"
    );
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // Leave browser open
})();
