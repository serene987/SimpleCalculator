// date -> 29/09/25 practicals before MCQ ca2
// showed linu how to set up selenium webdriver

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

  if (result === expected) {
    console.log(`✅ Passed: ${description} shows error`);
  } else {
    console.log(`❌ Failed: ${description}, Expected "${expected}", Got "${result}"`);
  }
}

(async function divisionByZeroTestSuite() {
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

    // All should trigger error
    let zeroTests = [
      { expr: ["5", "/", "0", "="], label: "5 ÷ 0" },
      { expr: ["10", "/", "0", "="], label: "10 ÷ 0" },
      { expr: ["999", "/", "0", "="], label: "999 ÷ 0" },
    ];

    for (let test of zeroTests) {
      await runTest(driver, test.expr, "Error !!! Can't divide with (0)", test.label);
    }
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // leave browser open
})();
