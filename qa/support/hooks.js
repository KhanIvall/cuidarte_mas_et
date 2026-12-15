const { After, Before, AfterAll, Status } = require("@cucumber/cucumber");
const fs = require("fs");
const path = require("path");

Before(async function (scenario) {
  this.scenarioName = scenario.pickle.name.replace(/[^\w\-]+/g, "_").slice(0, 80);
});

After(async function (scenario) {
  if (this.driver) {
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const status = scenario.result?.status === Status.PASSED ? "ok" : "fail";
    try {
      await this.shotAux(`${stamp}_${status}_${this.scenarioName}`);
      const logs = await this.driver.manage().logs().get("browser").catch(() => []);
      if (logs?.length) {
        const logPath = path.join(
          path.resolve(__dirname, "../reports/screenshots"),
          `${stamp}_${status}_${this.scenarioName}_console.txt`
        );
        fs.writeFileSync(
          logPath,
          logs.map((l) => `[${l.level.name}] ${l.message}`).join("\n"),
          "utf8"
        );
      }
    } catch {
      /* ignore evidence errors */
    }
  }
  await this.stopBrowser();
});

AfterAll(async function () {
  /* browsers closed per scenario */
});
