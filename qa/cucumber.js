module.exports = {
  default: {
    requireModule: [],
    require: ["features/steps/*.js", "support/*.js"],
    format: [
      "progress-bar",
      "json:reports/cucumber-report.json",
      "html:reports/cucumber-report.html",
      "summary",
    ],
    formatOptions: { snippetInterface: "async-await" },
    publishQuiet: true,
    worldParameters: {
      baseUrl: process.env.BASE_URL || "http://localhost:3334",
      apiUrl: process.env.API_URL || "http://localhost:4445",
      headless: process.env.HEADLESS !== "false",
    },
  },
};
