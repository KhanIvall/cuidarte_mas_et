const base = {
  requireModule: [],
  require: ["features/steps/*.js", "support/*.js"],
  formatOptions: { snippetInterface: "async-await" },
  publishQuiet: true,
  worldParameters: {
    baseUrl: process.env.BASE_URL || "http://localhost:3334",
    apiUrl: process.env.API_URL || "http://localhost:4445",
    headless: process.env.HEADLESS !== "false",
  },
};

module.exports = {
  default: {
    ...base,
    format: [
      "progress-bar",
      "json:reports/cucumber-report.json",
      "html:reports/cucumber-report.html",
      "summary",
    ],
  },
  ui: {
    ...base,
    format: [
      "progress-bar",
      "json:reports/cucumber-report-ui.json",
      "html:reports/cucumber-report-ui.html",
      "summary",
    ],
  },
  api: {
    ...base,
    format: [
      "progress-bar",
      "json:reports/cucumber-report-api.json",
      "html:reports/cucumber-report-api.html",
      "summary",
    ],
  },
};