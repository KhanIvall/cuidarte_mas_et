const { setWorldConstructor, setDefaultTimeout } = require("@cucumber/cucumber");
const { Builder, By, until } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const fs = require("fs");
const path = require("path");

setDefaultTimeout(60 * 1000);

class EtWorld {
  constructor({ parameters }) {
    this.params = parameters;
    this.baseUrl = parameters.baseUrl;
    this.apiUrl = parameters.apiUrl;
    this.driver = null;
    this.tokens = {};
    this.lastResponse = null;
    this.lastJson = null;
    this.evidenceDir = path.resolve(__dirname, "../../Evidencias/ET-04");
    fs.mkdirSync(this.evidenceDir, { recursive: true });
  }

  async startBrowser() {
    if (this.driver) return this.driver;
    const options = new chrome.Options();
    if (this.params.headless) {
      options.addArguments("--headless=new", "--window-size=1440,900");
    }
    options.addArguments("--disable-gpu", "--no-sandbox", "--disable-dev-shm-usage");
    this.driver = await new Builder()
      .forBrowser("chrome")
      .setChromeOptions(options)
      .build();
    return this.driver;
  }

  async stopBrowser() {
    if (this.driver) {
      await this.driver.quit();
      this.driver = null;
    }
  }

  // Capturas auxiliares (hook After y pasos intermedios): fuera de Evidencias para no duplicar las canónicas.
  async shotAux(name) {
    if (!this.driver) return;
    const dir = path.resolve(__dirname, "../reports/screenshots");
    fs.mkdirSync(dir, { recursive: true });
    const file = path.join(dir, `${name}.png`);
    const image = await this.driver.takeScreenshot();
    fs.writeFileSync(file, image, "base64");
    return file;
  }

  // Captura de página completa (formularios largos), con el protocolo de Chrome.
  async fullPng() {
    const m = await this.driver.sendAndGetDevToolsCommand("Page.getLayoutMetrics", {});
    const size = m.cssContentSize || m.contentSize;
    const { data } = await this.driver.sendAndGetDevToolsCommand("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: true,
      clip: { x: 0, y: 0, width: Math.ceil(size.width), height: Math.ceil(size.height), scale: 1 },
    });
    return data;
  }

  async shotFull(name) {
    if (!this.driver) return;
    const data = await this.fullPng();
    const file = path.join(this.evidenceDir, `${name}.png`);
    fs.writeFileSync(file, data, "base64");
    return file;
  }

  async shot(name) {
    if (!this.driver) return;
    const file = path.join(this.evidenceDir, `${name}.png`);
    const image = await this.driver.takeScreenshot();
    fs.writeFileSync(file, image, "base64");
    // Copia en página completa para armar las figuras del informe (fuera de Evidencias).
    const full = await this.fullPng();
    const dir = path.resolve(__dirname, "../reports/screenshots/completa");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, `${name}.png`), full, "base64");
    return file;
  }

  async api(method, route, { body, token } = {}) {
    const headers = { "Content-Type": "application/json" };
    if (token) headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${this.apiUrl}${route}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
    let json = null;
    const text = await res.text();
    try {
      json = text ? JSON.parse(text) : null;
    } catch {
      json = { raw: text };
    }
    this.lastResponse = res;
    this.lastJson = json;
    return { status: res.status, json, headers: res.headers };
  }

  By = By;
  until = until;
}

setWorldConstructor(EtWorld);
