const { Given, When, Then } = require("@cucumber/cucumber");
const assert = require("assert");
const fs = require("fs");
const path = require("path");
const { By, until, Key } = require("selenium-webdriver");

const LAB = {
  admin: { nombre_usuario: "admin", password: "admin" },
  medico: { nombre_usuario: "medico", password: "medico" },
  paciente: { nombre_usuario: "paciente", password: "paciente" },
};

Given("que abro el navegador en el frontend ET", async function () {
  const driver = await this.startBrowser();
  await driver.get(`${this.baseUrl}/login`);
  await driver.wait(until.elementLocated(By.css('[data-testid="button-login"]')), 15000);
});

When("inicio sesión UI como {string}", async function (rol) {
  const creds = LAB[rol];
  assert.ok(creds, `Rol desconocido: ${rol}`);
  const driver = this.driver;
  await driver.get(`${this.baseUrl}/login`);
  const user = await driver.wait(
    until.elementLocated(By.css('[data-testid="input-nombre-usuario"]')),
    15000
  );
  const pass = await driver.findElement(By.css('[data-testid="input-password"]'));
  await user.clear();
  await user.sendKeys(creds.nombre_usuario);
  await pass.clear();
  await pass.sendKeys(creds.password);
  await driver.findElement(By.css('[data-testid="button-login"]')).click();
  await driver.wait(async () => {
    const url = await driver.getCurrentUrl();
    return url.includes("/home") || url.endsWith("/");
  }, 20000);
  this.currentRole = rol;
});

When("navego a {string}", async function (route) {
  await this.driver.get(`${this.baseUrl}${route}`);
  await this.driver.sleep(800);
});

When("guardo captura {string}", async function (name) {
  await this.shot(name);
});

When("guardo el token de sesión local", async function () {
  this.savedToken = await this.driver.executeScript(
    "return window.localStorage.getItem('token') || window.sessionStorage.getItem('token');"
  );
  if (!this.savedToken) {
    // AuthContext puede usar otra clave
    const all = await this.driver.executeScript(`
      const out = {};
      for (let i = 0; i < localStorage.length; i++) {
        const k = localStorage.key(i);
        out[k] = localStorage.getItem(k);
      }
      return out;
    `);
    this.savedStorage = all;
    this.savedToken =
      all.token ||
      all.accessToken ||
      Object.values(all).find((v) => typeof v === "string" && v.split(".").length === 3);
  }
  assert.ok(this.savedToken, `No se encontró JWT en storage: ${JSON.stringify(this.savedStorage || {})}`);
});

When("cierro sesión desde la interfaz", async function () {
  const driver = this.driver;
  // Intentar menú usuario / botón salir
  const candidates = [
    By.xpath("//*[contains(text(),'Cerrar sesión') or contains(text(),'Salir') or contains(text(),'Logout')]"),
    By.css('[data-testid="button-logout"]'),
  ];
  let clicked = false;
  for (const by of candidates) {
    const els = await driver.findElements(by);
    if (els.length) {
      try {
        await els[0].click();
        clicked = true;
        break;
      } catch {
        /* try next */
      }
    }
  }
  if (!clicked) {
    // Fallback: limpiar storage como haría un logout de cliente
    await driver.executeScript(
      "localStorage.clear(); sessionStorage.clear(); window.location.href='/login';"
    );
  }
  await driver.sleep(1000);
  await driver.wait(async () => (await driver.getCurrentUrl()).includes("/login"), 15000);
});

Then("la URL actual debe contener {string}", async function (part) {
  const url = await this.driver.getCurrentUrl();
  assert.ok(url.includes(part), `URL ${url} no contiene ${part}`);
});

Then("no debo permanecer autorizado en {string}", async function (route) {
  const url = await this.driver.getCurrentUrl();
  const body = await this.driver.findElement(By.css("body")).getText();
  const blocked =
    !url.includes(route) ||
    url.includes("/login") ||
    url.includes("/home") ||
    /no autorizado|sin permiso|acceso denegado/i.test(body);
  // RoleGuard redirige o deja vacío; aceptamos redirección fuera de la ruta admin
  assert.ok(
    blocked || !url.endsWith(route),
    `Paciente parece autorizado en ${url}`
  );
});

Then(
  "el token guardado sigue siendo aceptado por {string} {string}",
  async function (method, route) {
    const { status } = await this.api(method, route, { token: this.savedToken });
    const note = `${method} ${route} tras logout UI: HTTP ${status} (hallazgo H2 si 200)\n`;
    fs.writeFileSync(path.join(this.evidenceDir, "07_token_post_logout.txt"), note, "utf8");
    assert.strictEqual(
      status,
      200,
      `Tras logout UI el token aún debería valer en API (H2); status=${status}`
    );
  }
);
