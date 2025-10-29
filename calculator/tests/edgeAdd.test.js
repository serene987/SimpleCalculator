// tests/edge testing-robust.js
import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

const OP_SEL = { "+": ".plus" };

async function findAndClick(driver, locator, timeout = 2000) {
  const el = await driver.wait(until.elementLocated(locator), timeout);
  await driver.wait(until.elementIsVisible(el), timeout);
  try {
    await el.click();
  } catch (err) {
    // retry once in case of transient stale element
    if (err.name && err.name.includes("StaleElementReference")) {
      const el2 = await driver.findElement(locator);
      await el2.click();
    } else {
      throw err;
    }
  }
}

// click a digit and wait until display endsWith that digit (or becomes digit when prev was '0')
async function clickDigit(driver, digit) {
  const dispLocator = By.css(".display");
  const prevText = await driver.findElement(dispLocator).getText();
  await findAndClick(driver, By.xpath(`//button[text()='${digit}']`));
  await driver.wait(async () => {
    const t = await driver.findElement(dispLocator).getText();
    // when prev was '0', new t should equal digit (not '0digit')
    if (prevText === "0") return t === digit;
    // otherwise we expect the display to end with the digit we just typed
    return t.endsWith(digit);
  }, 1500);
  await sleep(150);
}

async function clickOperator(driver, operator) {
  const dispLocator = By.css(".display");
  await findAndClick(driver, By.css(OP_SEL[operator]));
  // wait until display contains the operator char (calculator appends raw operator such as '+', '*' etc.)
  await driver.wait(async () => {
    const t = await driver.findElement(dispLocator).getText();
    return t.includes(operator);
  }, 1500);
  await sleep(150);
}

// sequence can contain multi-digit tokens (e.g. "10") or operators ("+", "=")
async function clickSequence(driver, sequence) {
  for (const token of sequence) {
    if (token === "+") {
      await clickOperator(driver, "+");
    } else if (token === "=") {
      await findAndClick(driver, By.css(".equals"));
      await sleep(300);
    } else {
      // token is number string -> click digits sequentially (with checks)
      for (const digit of token.split("")) {
        await clickDigit(driver, digit);
      }
    }
    // small breathing room
    await sleep(100);
  }
}

// Run a single test
async function runTest(driver, sequence, expected, description) {
  console.log(`\n▶ Running Test: ${description}`);
  // clear
  await findAndClick(driver, By.css(".clear"));
  await sleep(300);

  // perform clicks
  await clickSequence(driver, sequence);

  // check display
  const displayEl = await driver.wait(until.elementLocated(By.css(".display")), 2000);
  const result = await displayEl.getText();

  if (result === expected.toString()) {
    console.log(`✅ Passed: ${description} = ${expected}`);
  } else {
    console.log(`❌ Failed: ${description}, Expected ${expected}, Got ${result}`);
  }
}

(async function calculatorTestSuite() {
  const options = new chrome.Options();
  options.setChromeBinaryPath(
    "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe"
  );

  const driver = await new Builder().forBrowser("chrome").setChromeOptions(options).build();

  try {
    await driver.get("http://localhost:5173/");
    await sleep(1000);

    // --- EDGE CASES: Consecutive operators
    console.log("\n🔍 Edge: Consecutive operator (5 ++ 2)");
    await runTest(driver, ["5", "+", "+", "2", "="], 7, "Edge Case (5 ++ 2 -> 5 + 2)");

    console.log("\n🔍 Edge: Consecutive operators (10 +++ 20)");
    await runTest(driver, ["10", "+", "+", "+", "20", "="], 30, "Edge Case (10 +++ 20 -> 10 + 20)");

    console.log("\n🔍 Edge: Mixed consecutive operators (5 + - 2)");
    // expected: last operator should replace previous, so 5 + - 2 -> 5 - 2 -> 3
    await runTest(driver, ["5", "+", "-", "2", "="], 3, "Edge Case (5 + - 2 -> 5 - 2)");

    console.log("\nAll tests finished (browser left open).");
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
  // note: not quitting driver so you can inspect
})();
