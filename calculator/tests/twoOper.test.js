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
      await sleep(300);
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

(async function twoOperatorIntegration() {
  let options = new chrome.Options();
  options.setChromeBinaryPath("C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe");

  let driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();

  try {
    await driver.get("http://localhost:5173/");
    await sleep(1000);

    console.log("🚀 Starting Two-Operator Integration Tests...");

    // -------------------------
    // SINGLE DIGIT COMBINATIONS
    // -------------------------
    const singleDigitTests = [
      { seq: ["5", "+", "3", "-", "2", "="], expected: 6, label: "5 + 3 - 2" },
      { seq: ["4", "+", "2", "*", "3", "="], expected: 10, label: "4 + 2 * 3" },
      { seq: ["8", "+", "6", "/", "2", "="], expected: 11, label: "8 + 6 / 2" },
      { seq: ["9", "-", "3", "*", "2", "="], expected: 3, label: "9 - 3 * 2" },
      { seq: ["8", "-", "4", "/", "2", "="], expected: 6, label: "8 - 4 / 2" },
      { seq: ["6", "*", "4", "/", "2", "="], expected: 12, label: "6 * 4 / 2" },
    ];

    for (let t of singleDigitTests) await runTest(driver, t.seq, t.expected, `Single Digits → ${t.label}`);
    // ------------------------------------
    // DECIMAL TWO-OPERATOR INTEGRATION TESTS
    // ------------------------------------
    let decimalTwoOperatorTests = [
      { expr: ["1.5", "+", "2.5", "-", "1.0", "="], expected: 3.0, label: "1.5 + 2.5 - 1.0" },
      { expr: ["2.0", "+", "3.0", "*", "1.5", "="], expected: 6.5, label: "2 + 3 * 1.5 (operator precedence)" },
      { expr: ["4.5", "*", "2.0", "-", "1.0", "="], expected: 8.0, label: "4.5 * 2 - 1" },
    ];

    for (let test of decimalTwoOperatorTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Two-Operator (${test.label})`);
    }

    // -------------------------
    // DOUBLE DIGIT COMBINATIONS
    // -------------------------
    const doubleDigitTests = [
      { seq: ["12", "+", "10", "-", "5", "="], expected: 17, label: "12 + 10 - 5" },
      { seq: ["10", "+", "20", "*", "2", "="], expected: 50, label: "10 + 20 * 2" },
      { seq: ["40", "-", "10", "/", "5", "="], expected: 38, label: "40 - 10 / 5" },
      { seq: ["15", "*", "3", "/", "5", "="], expected: 9, label: "15 * 3 / 5" },
    ];

    for (let t of doubleDigitTests) await runTest(driver, t.seq, t.expected, `Double Digits → ${t.label}`);

    // -------------------------
    // TRIPLE DIGIT COMBINATIONS
    // -------------------------
    const tripleDigitTests = [
      { seq: ["100", "+", "200", "-", "50", "="], expected: 250, label: "100 + 200 - 50" },
      { seq: ["300", "+", "100", "*", "2", "="], expected: 500, label: "300 + 100 * 2" },
      { seq: ["500", "-", "200", "/", "10", "="], expected: 480, label: "500 - 200 / 10" },
      { seq: ["250", "*", "2", "/", "5", "="], expected: 100, label: "250 * 2 / 5" },
    ];

    for (let t of tripleDigitTests) await runTest(driver, t.seq, t.expected, `Triple Digits → ${t.label}`);

    console.log("\n✅ All Two-Operator Integration Tests Completed Successfully.");

  } catch (err) {
    console.error("❌ Integration Test Error:", err);
  }
})();
