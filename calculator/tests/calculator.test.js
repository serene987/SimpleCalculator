import { Builder, By, until } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome.js";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

(async function calculatorTest() {
  // Configure Brave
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

    await driver.findElement(By.xpath("//button[text()='7']")).click();
    await sleep(1000); // wait for 1 sec

    await driver.findElement(By.css(".plus")).click();
    await sleep(1000);

    await driver.findElement(By.xpath("//button[text()='8']")).click();
    await sleep(1000); 

    await driver.findElement(By.css(".equals")).click();
    await sleep(1000);

    // Wait for display
    let display = await driver.wait(
      until.elementLocated(By.css(".display")),
      2000
    );

    let result = await display.getText();

    if (result === "15") {
      console.log("✅ Test Passed: 7 + 8 = 15");
    } else {
      console.log(`❌ Test Failed: Expected 15 but got ${result}`);
    }
  } catch (err) {
    console.error("❌ Test Error:", err);
  }
})();
