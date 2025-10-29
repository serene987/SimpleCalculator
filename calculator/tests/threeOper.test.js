import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function clickButton(driver, text) {
  await driver.findElement(By.xpath(`//button[text()='${text}']`)).click();
  await sleep(200);
}

async function clickOperator(driver, operator) {
  const map = {
    "+": ".plus",
    "-": ".minus",
    "*": ".multi",
    "/": ".divide",
  };
  await driver.findElement(By.css(map[operator])).click();
  await sleep(200);
}

async function runTest(driver, sequence, expected, label) {
  console.log(`\n▶ Running Test: ${label}`);
  await driver.findElement(By.css(".clear")).click();
  await sleep(300);

  for (let token of sequence) {
    if (["+", "-", "*", "/"].includes(token)) {
      await clickOperator(driver, token);
    } else if (token === "=") {
      await driver.findElement(By.css(".equals")).click();
      await sleep(400);
    } else {
      for (let digit of token.split("")) {
        await clickButton(driver, digit);
      }
    }
  }

  const display = await driver.wait(until.elementLocated(By.css(".display")), 2000);
  const result = await display.getText();
  console.log(`Expected: ${expected}, Got: ${result}`);

  if (result === expected.toString()) {
    console.log(`✅ Passed: ${label}`);
  } else {
    console.log(`❌ Failed: ${label}`);
  }
}

(async function threeOperatorIntegration() {
  let options = new chrome.Options();
  options.setChromeBinaryPath("C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe");

  let driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();

  try {
    await driver.get("http://localhost:5173/");
    await sleep(1000);

    console.log("🚀 Starting Three-Operator Integration Tests...");

    // -------------------------
    // SINGLE DIGIT EXPRESSIONS
    // -------------------------
    const singleDigitTests = [
      { seq: ["5", "+", "3", "-", "2", "*", "2", "="], expected: 4, label: "5 + 3 - 2 * 2" },
      { seq: ["8", "-", "2", "+", "3", "*", "2", "="], expected: 12, label: "8 - 2 + 3 * 2" },
      { seq: ["9", "/", "3", "+", "2", "*", "4", "="], expected: 11, label: "9 / 3 + 2 * 4" },
      { seq: ["6", "*", "2", "-", "3", "+", "1", "="], expected: 10, label: "6 * 2 - 3 + 1" },
    ];

    for (let t of singleDigitTests) await runTest(driver, t.seq, t.expected, `Single Digits → ${t.label}`);

    // ------------------------------------
    // DECIMAL THREE-OPERATOR INTEGRATION TESTS
    // ------------------------------------
    let decimalThreeOperatorTests = [
      { expr: ["1.2", "+", "2.3", "-", "1.0", "+", "0.5", "="], expected: 3.0, label: "1.2 + 2.3 - 1.0 + 0.5" },
      { expr: ["2.0", "+", "3.0", "*", "2.0", "-", "1.0", "="], expected: 7.0, label: "2 + 3 * 2 - 1" },
      { expr: ["6.0", "÷", "2.0", "+", "1.5", "*", "2.0", "="], expected: 6.0, label: "6 ÷ 2 + 1.5 * 2" },
      { expr: ["9.0", "-", "3.0", "+", "1.5", "÷", "1.5", "="], expected: 7.0, label: "9 - 3 + 1.5 ÷ 1.5" },
      { expr: ["10.0", "-", "5.5", "+", "2.5", "*", "1.2", "="], expected: 7.5, label: "10 - 5.5 + 2.5 * 1.2" },
    ];

    for (let test of decimalThreeOperatorTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Three-Operator (${test.label})`);
    }
      
    // -------------------------
    // DOUBLE DIGIT EXPRESSIONS
    // -------------------------
    const doubleDigitTests = [
      { seq: ["10", "+", "20", "-", "5", "*", "2", "="], expected: 20, label: "10 + 20 - 5 * 2" },
      { seq: ["30", "-", "10", "+", "20", "/", "5", "="], expected: 24, label: "30 - 10 + 20 / 5" },
      { seq: ["50", "/", "10", "*", "4", "+", "3", "="], expected: 23, label: "50 / 10 * 4 + 3" },
      { seq: ["25", "+", "15", "*", "2", "-", "10", "="], expected: 45, label: "25 + 15 * 2 - 10" },
    ];

    for (let t of doubleDigitTests) await runTest(driver, t.seq, t.expected, `Double Digits → ${t.label}`);

    // -------------------------
    // TRIPLE DIGIT EXPRESSIONS
    // -------------------------
    const tripleDigitTests = [
      { seq: ["100", "+", "200", "-", "50", "*", "2", "="], expected: 200, label: "100 + 200 - 50 * 2" },
      { seq: ["300", "-", "100", "+", "200", "/", "4", "="], expected: 250, label: "300 - 100 + 200 / 4" },
      { seq: ["500", "/", "5", "*", "3", "+", "20", "="], expected: 320, label: "500 / 5 * 3 + 20" },
      { seq: ["250", "*", "2", "-", "100", "+", "50", "="], expected: 450, label: "250 * 2 - 100 + 50" },
    ];

    for (let t of tripleDigitTests) await runTest(driver, t.seq, t.expected, `Triple Digits → ${t.label}`);

    console.log("\n✅ All Three-Operator Integration Tests Completed Successfully.");

  } catch (err) {
    console.error("❌ Integration Test Error:", err);
  }
})();
