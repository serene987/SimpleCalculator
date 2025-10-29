import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function clickSequence(driver, sequence) {
  for (let token of sequence) {
    if (token === "+") {
      await driver.findElement(By.css(".plus")).click();
    } else if (token === "=") {
      await driver.findElement(By.css(".equals")).click();
    } else {
      // split digits (e.g., "12" → click "1" then "2")
      for (let digit of token.split("")) {
        await driver.findElement(By.xpath(`//button[text()='${digit}']`)).click();
      }
    }
    await sleep(400);
  }
}

//  Run a single test
async function runTest(driver, sequence, expected, description) {
  console.log(`\n▶ Running Test: ${description}`);

  // clear
  await driver.findElement(By.css(".clear")).click();
  await sleep(300);

  // click through sequence
  await clickSequence(driver, sequence);

  // check display
  let display = await driver.wait(until.elementLocated(By.css(".display")), 2000);
  let result = await display.getText();

  if (result === expected.toString()) {
    console.log(`✅ Passed: ${description} = ${expected}`);
  } else {
    console.log(`❌ Failed: ${description}, Expected ${expected}, Got ${result}`);
  }
}

(async function calculatorTestSuite() {
  let options = new chrome.Options();
  // open the browser to localhost:5173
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
    // SINGLE DIGITS (up to 5 terms)
    // -----------------------------
    for (let count = 2; count <= 5; count++) {
      let nums = Array.from({ length: count }, (_, i) => i + 1); // [1,2,...]
      let sequence = nums.map(String).flatMap((n, i) => (i < nums.length - 1 ? [n, "+"] : [n, "="]));
      let expected = nums.reduce((a, b) => a + b, 0);
      await runTest(driver, sequence, expected, `Single Digits (${nums.join("+")})`);
    }

    // -----------------------------
    // DECIMAL ADDITION TESTS
    // -----------------------------
    let decimalAdditionTests = [
      { expr: ["1.5", "+", "2.5", "="], expected: 4.0, label: "1.5 + 2.5" },
      { expr: ["0.1", "+", "0.2", "="], expected: 0.3, label: "0.1 + 0.2" },
      { expr: ["5.75", "+", "4.25", "="], expected: 10.0, label: "5.75 + 4.25" },
      { expr: ["10.1", "+", "0.9", "="], expected: 11.0, label: "10.1 + 0.9" },
      { expr: ["2.25", "+", "3.75", "+", "1.0", "="], expected: 7.0, label: "chained decimal addition" },
    ];

    for (let test of decimalAdditionTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Addition (${test.label})`);
    }

    // -----------------------------
    // DOUBLE DIGITS
    // -----------------------------
    let doubleTests = [
      { expr: ["11", "+", "2", "="], expected: 13, label: "aa+b" },
      { expr: ["11", "+", "22", "="], expected: 33, label: "aa+bb" },
      { expr: ["1", "+", "22", "="], expected: 23, label: "a+bb" },
      { expr: ["12", "+", "34", "+", "56", "="], expected: 102, label: "3 double terms" },
      { expr: ["10", "+", "20", "+", "30", "+", "40", "+", "50", "="], expected: 150, label: "5 double terms" },
    ];

    for (let test of doubleTests) {
      await runTest(driver, test.expr, test.expected, `Double Digits (${test.label})`);
    }

    // -----------------------------
    // TRIPLE DIGITS
    // -----------------------------
    let tripleTests = [
      { expr: ["100", "+", "200", "="], expected: 300, label: "aaa+bbb (triple)" },
      { expr: ["123", "+", "456", "+", "321", "="], expected: 900, label: "3 triple terms" },
      { expr: ["111", "+", "222", "+", "333", "+", "444", "+", "555", "="], expected: 1665, label: "5 triple terms" },
    ];

    for (let test of tripleTests) {
      await runTest(driver, test.expr, test.expected, `Triple Digits (${test.label})`);
    }
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // leave browser open for inspection
})();
