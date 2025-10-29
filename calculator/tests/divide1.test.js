// date -> 29/09/25 practicals before MCQ ca2


import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function clickSequence(driver, sequence) {
  for (let token of sequence) {
    if (token === "/") {
      await driver.findElement(By.css(".divide")).click();
    } else if (token === "=") {
      await driver.findElement(By.css(".equals")).click();
    } else {
      for (let digit of token.split("")) {
        await driver.findElement(By.xpath(`//button[text()='${digit}']`)).click();
      }
    }
    await sleep(400);
  }
}

async function runTest(driver, sequence, expected, description) {
  console.log(`\n▶ Running Test: ${description}`);

  await driver.findElement(By.css(".clear")).click();
  await sleep(300);

  await clickSequence(driver, sequence);

  let display = await driver.wait(until.elementLocated(By.css(".display")), 2000);
  let result = await display.getText();

  if (result === expected.toString()) {
    console.log(`✅ Passed: ${description} = ${expected}`);
  } else {
    console.log(`❌ Failed: ${description}, Expected ${expected}, Got ${result}`);
  }
}

(async function divisionTestSuite() {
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
    // SINGLE DIGITS
    // -----------------------------
    let singleTests = [
      { expr: ["8", "/", "2", "="], expected: 4, label: "8 ÷ 2" },
      { expr: ["9", "/", "3", "="], expected: 3, label: "9 ÷ 3" },
      { expr: ["7", "/", "2", "="], expected: 3.5, label: "7 ÷ 2 (decimal)" },
    ];

    for (let test of singleTests) {
      await runTest(driver, test.expr, test.expected, `Single (${test.label})`);
    }

    // -----------------------------
    // DECIMAL DIVISION TESTS
    // -----------------------------
    let decimalDivisionTests = [
      { expr: ["5.0", "÷", "2.0", "="], expected: 2.5, label: "5.0 ÷ 2.0" },
      { expr: ["7.5", "÷", "2.5", "="], expected: 3.0, label: "7.5 ÷ 2.5" },
      { expr: ["0.9", "÷", "0.3", "="], expected: 3.0, label: "0.9 ÷ 0.3" },
      { expr: ["10.5", "÷", "3.5", "="], expected: 3.0, label: "10.5 ÷ 3.5" },
      { expr: ["7.2", "÷", "3.6", "÷", "2", "="], expected: 1.0, label: "chained decimal division" },
    ];

    for (let test of decimalDivisionTests) {
      await runTest(driver, test.expr, test.expected, `Decimal Division (${test.label})`);
    }


    // -----------------------------
    // DOUBLE DIGITS
    // -----------------------------
    let doubleTests = [
      { expr: ["12", "/", "3", "="], expected: 4, label: "12 ÷ 3" },
      { expr: ["100", "/", "25", "="], expected: 4, label: "100 ÷ 25" },
      { expr: ["50", "/", "4", "="], expected: 12.5, label: "50 ÷ 4" },
    ];

    for (let test of doubleTests) {
      await runTest(driver, test.expr, test.expected, `Double (${test.label})`);
    }

    // -----------------------------
    // MULTI-TERM DIVISIONS
    // -----------------------------
    let multiTests = [
      { expr: ["100", "/", "2", "/", "5", "="], expected: 10, label: "100 ÷ 2 ÷ 5" },
      { expr: ["200", "/", "2", "/", "2", "/", "5", "="], expected: 10, label: "200 ÷ 2 ÷ 2 ÷ 5" },
    ];

    for (let test of multiTests) {
      await runTest(driver, test.expr, test.expected, `Multi (${test.label})`);
    }
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // leave browser open
})();
