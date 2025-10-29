// date -> 29/09/25 practicals before MCQ ca2

import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function clickSequence(driver, sequence) {
  for (let token of sequence) {
    if (token === "*") {
      await driver.findElement(By.css(".multi")).click();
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

// Run a single test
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
  // Brave path on Windows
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
      let sequence = nums.map(String).flatMap((n, i) => (i < nums.length - 1 ? [n, "*"] : [n, "="]));
      let expected = nums.reduce((a, b) => a * b);
      await runTest(driver, sequence, expected, `Single Digits (${nums.join("×")})`);
    }

    // -----------------------------
    // DECIMAL MULTIPLICATION TESTS
    // -----------------------------
    let decimalMultiplicationTests = [
      { expr: ["1.5", "*", "2", "="], expected: 3.0, label: "1.5 * 2" },
      { expr: ["2.5", "*", "2.5", "="], expected: 6.25, label: "2.5 * 2.5" },
      { expr: ["0.5", "*", "4", "="], expected: 2.0, label: "0.5 * 4" },
      { expr: ["1.2", "*", "3.3", "="], expected: 3.96, label: "1.2 * 3.3" },
      { expr: ["2.5", "*", "1.5", "*", "2", "="], expected: 7.5, label: "chained decimal multiplication" },
    ];

    for (let test of decimalMultiplicationTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Multiplication (${test.label})`);
    }


    // -----------------------------
    // DOUBLE DIGITS
    // -----------------------------
    let doubleTests = [
      { expr: ["11", "*", "2", "="], expected: 22, label: "aa*b" },
      { expr: ["11", "*", "22", "="], expected: 242, label: "aa*bb" },
      { expr: ["3", "*", "22", "="], expected: 66, label: "a*bb" },
      { expr: ["12", "*", "3", "*", "2", "="], expected: 72, label: "3 double terms" },
      { expr: ["10", "*", "20", "*", "2", "*", "2", "*", "1", "="], expected: 800, label: "5 double terms" },
    ];

    for (let test of doubleTests) {
      await runTest(driver, test.expr, test.expected, `Double Digits (${test.label})`);
    }

    // -----------------------------
    // TRIPLE DIGITS
    // -----------------------------
    let tripleTests = [
      { expr: ["100", "*", "2", "="], expected: 200, label: "aa*bb (triple)" },
      { expr: ["10", "*", "20", "*", "3", "="], expected: 600, label: "3 triple terms" },
      { expr: ["2", "*", "111", "*", "3", "*", "4", "*", "5", "="], expected: 13320, label: "5 terms (mix triple/double)" },
    ];

    for (let test of tripleTests) {
      await runTest(driver, test.expr, test.expected, `Triple Digits (${test.label})`);
    }
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // leave browser open for inspection
})();
