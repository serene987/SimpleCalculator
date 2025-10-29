import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function clickSequence(driver, sequence) {
  for (let token of sequence) {
    if (token === "-") {
      await driver.findElement(By.css(".minus")).click();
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
      let sequence = nums.map(String).flatMap((n, i) => (i < nums.length - 1 ? [n, "-"] : [n, "="]));
      let expected = nums.reduce((a, b) => a - b);
      await runTest(driver, sequence, expected, `Single Digits (${nums.join("-")})`);
    }

    // -----------------------------
    // DECIMAL SUBTRACTION TESTS
    // -----------------------------
    let decimalSubtractionTests = [
      { expr: ["5.5", "-", "2.2", "="], expected: 3.3, label: "5.5 - 2.2" },
      { expr: ["10.0", "-", "7.5", "="], expected: 2.5, label: "10.0 - 7.5" },
      { expr: ["0.3", "-", "0.1", "="], expected: 0.2, label: "0.3 - 0.1" },
      { expr: ["6.25", "-", "1.25", "="], expected: 5.0, label: "6.25 - 1.25" },
      { expr: ["10.5", "-", "3.25", "-", "1.25", "="], expected: 6.0, label: "chained decimal subtraction" },
    ];

    for (let test of decimalSubtractionTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Subtraction (${test.label})`);
    }

    // -----------------------------
    // DOUBLE DIGITS
    // -----------------------------
    let doubleTests = [
      { expr: ["11", "-", "2", "="], expected: 9, label: "aa-b" },
      { expr: ["22", "-", "11", "="], expected: 11, label: "aa-bb" },
      { expr: ["1", "-", "22", "="], expected: -21, label: "a-bb" },
      { expr: ["56", "-", "34", "-", "12", "="], expected: 10, label: "3 double terms" },
      { expr: ["100", "-", "20", "-", "30", "-", "40", "-", "5", "="], expected: 5, label: "5 double terms" },
    ];

    for (let test of doubleTests) {
      await runTest(driver, test.expr, test.expected, `Double Digits (${test.label})`);
    }

    // -----------------------------
    // TRIPLE DIGITS
    // -----------------------------
    let tripleTests = [
      { expr: ["200", "-", "100", "="], expected: 100, label: "aa-bb (triple)" },
      { expr: ["500", "-", "123", "-", "77", "="], expected: 300, label: "3 triple terms" },
      { expr: ["1111", "-", "222", "-", "333", "-", "111", "-", "111", "="], expected: 334, label: "5 triple terms" },
    ];

    for (let test of tripleTests) {
      await runTest(driver, test.expr, test.expected, `Triple Digits (${test.label})`);
    }
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // leave browser open for inspection
})();
