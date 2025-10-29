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

(async function fourOperatorIntegration() {
  let options = new chrome.Options();
  options.setChromeBinaryPath("C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe");

  let driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();

  try {
    await driver.get("http://localhost:5173/");
    await sleep(1000);

    console.log("🚀 Starting Four-Operator Integration Tests...");

    // ---------------------------------
    // SINGLE DIGIT EXPRESSIONS (4 ops)
    // ---------------------------------
    const singleDigitTests = [
      { seq: ["8", "-", "2", "+", "3", "*", "2", "/", "3", "="], expected: 8, label: "8 - 2 + 3 * 2 / 3" },
      { seq: ["9", "/", "3", "+", "2", "*", "4", "-", "1", "="], expected: 10, label: "9 / 3 + 2 * 4 - 1" },
      { seq: ["6", "*", "2", "-", "3", "+", "1", "/", "2", "="], expected: 9.5, label: "6 * 2 - 3 + 1 / 2" },
    ];

    for (let t of singleDigitTests) await runTest(driver, t.seq, t.expected, `Single Digits → ${t.label}`);

    // ------------------------------------
    // DECIMAL FOUR-OPERATOR INTEGRATION TESTS
    // ------------------------------------
    let decimalFourOperatorTests = [
      { expr: ["2.0", "+", "3.0", "-", "1.0", "*", "2.0", "÷", "2.0", "="], expected: 4.0, label: "2 + 3 - 1 * 2 ÷ 2" },
      { expr: ["10.5", "-", "2.5", "+", "3.0", "*", "1.5", "÷", "1.5", "="], expected: 11.0, label: "10.5 - 2.5 + 3 * 1.5 ÷ 1.5" },
      { expr: ["5.0", "+", "2.0", "*", "3.0", "-", "1.0", "÷", "2.0", "="], expected: 10.5, label: "5 + 2 * 3 - 1 ÷ 2" },
      { expr: ["8.0", "÷", "2.0", "+", "3.0", "-", "1.5", "*", "2.0", "="], expected: 4.0, label: "8 ÷ 2 + 3 - 1.5 * 2" },
      { expr: ["12.0", "-", "3.0", "+", "2.0", "*", "1.5", "÷", "3.0", "="], expected: 10.0, label: "12 - 3 + 2 * 1.5 ÷ 3" },
    ];

    for (let test of decimalFourOperatorTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Four-Operator (${test.label})`);
    }

    // ---------------------------------
    // DOUBLE DIGIT EXPRESSIONS (4 ops)
    // ---------------------------------
    const doubleDigitTests = [
      { seq: ["10", "+", "20", "-", "5", "*", "2", "/", "5", "="], expected: 28, label: "10 + 20 - 5 * 2 / 5" },
      { seq: ["30", "-", "10", "+", "20", "/", "5", "*", "2", "="], expected: 28, label: "30 - 10 + 20 / 5 * 2" },
      { seq: ["50", "/", "10", "*", "4", "+", "3", "-", "5", "="], expected: 18, label: "50 / 10 * 4 + 3 - 5" },
      { seq: ["25", "+", "15", "*", "2", "-", "10", "/", "5", "="], expected: 53, label: "25 + 15 * 2 - 10 / 5" },
    ];

    for (let t of doubleDigitTests) await runTest(driver, t.seq, t.expected, `Double Digits → ${t.label}`);

    // ---------------------------------
    // TRIPLE DIGIT EXPRESSIONS (4 ops)
    // ---------------------------------
    const tripleDigitTests = [
      { seq: ["100", "+", "200", "-", "50", "*", "2", "/", "5", "="], expected: 280, label: "100 + 200 - 50 * 2 / 5" },
      { seq: ["300", "-", "100", "+", "200", "/", "4", "*", "3", "="], expected: 350, label: "300 - 100 + 200 / 4 * 3" },
      { seq: ["500", "/", "5", "*", "3", "+", "20", "-", "10", "="], expected: 310, label: "500 / 5 * 3 + 20 - 10" },
      { seq: ["250", "*", "2", "-", "100", "+", "50", "/", "10", "="], expected: 405, label: "250 * 2 - 100 + 50 / 10" },
    ];

    for (let t of tripleDigitTests) await runTest(driver, t.seq, t.expected, `Triple Digits → ${t.label}`);

    // ---------------------------------
    // DIVIDE-BY-ZERO CASES
    // ---------------------------------
    const divideByZeroTests = [
      { seq: ["5", "+", "3", "/", "0", "=",], expected: "Error !!! Can't divide with (0)", label: "5 + 3 / 0" },
      { seq: ["10", "-", "5", "*", "2", "/", "0", "="], expected: "Error !!! Can't divide with (0)", label: "10 - 5 * 2 / 0" },
    ];

    for (let t of divideByZeroTests) await runTest(driver, t.seq, t.expected, `Error Handling → ${t.label}`);

    console.log("\n✅ All Four-Operator Integration Tests Completed Successfully.");

  } catch (err) {
    console.error("❌ Integration Test Error:", err);
  }
})();
