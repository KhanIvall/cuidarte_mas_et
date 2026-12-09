const { Given, When, Then } = require("@cucumber/cucumber");
const assert = require("assert");

const LAB = {
  admin: { nombre_usuario: "admin", password: "admin" },
  medico: { nombre_usuario: "medico", password: "medico" },
  paciente: { nombre_usuario: "paciente", password: "paciente" },
};

Given("que la API está disponible en el ambiente ET", async function () {
  const res = await fetch(`${this.apiUrl}/docs`);
  assert.ok(res.ok || res.status === 200, `API no responde en ${this.apiUrl}`);
});

Given("que inicio sesión API como {string}", async function (rol) {
  const creds = LAB[rol];
  assert.ok(creds, `Rol desconocido: ${rol}`);
  const { status, json } = await this.api("POST", "/autenticacion/login", {
    body: creds,
  });
  assert.strictEqual(status, 200, `Login ${rol} falló: ${status}`);
  assert.ok(json?.token, "Sin token");
  this.tokens[rol] = json.token;
  this.currentToken = json.token;
  this.currentRole = rol;
});

When("consulto {string} {string} sin cuerpo", async function (method, route) {
  await this.api(method, route);
});

When("consulto {string} {string} con mi token", async function (method, route) {
  await this.api(method, route, { token: this.currentToken });
});

When(
  "consulto {string} {string} con cuerpo:",
  async function (method, route, doc) {
    const body = JSON.parse(doc);
    await this.api(method, route, { body, token: this.currentToken });
  }
);

When(
  "intento login API con usuario {string} y clave {string}",
  async function (user, pass) {
    await this.api("POST", "/autenticacion/login", {
      body: { nombre_usuario: user, password: pass },
    });
  }
);

Then("el código HTTP debe ser {int}", async function (code) {
  assert.strictEqual(
    this.lastResponse.status,
    code,
    `Esperado ${code}, obtenido ${this.lastResponse.status}: ${JSON.stringify(this.lastJson)}`
  );
});

Then("el código HTTP debe ser {int} o {int}", async function (a, b) {
  const s = this.lastResponse.status;
  assert.ok(
    s === a || s === b,
    `Esperado ${a} o ${b}, obtenido ${s}: ${JSON.stringify(this.lastJson)}`
  );
});

Then("el código HTTP no debe ser {int} ni {int}", async function (a, b) {
  const s = this.lastResponse.status;
  assert.ok(
    s !== a && s !== b,
    `No se esperaba ${a}/${b}; obtenido ${s} (H7/H11: endpoint sin corte de rol)`
  );
});

Then("la respuesta debe ser una lista", async function () {
  assert.ok(Array.isArray(this.lastJson), "La respuesta no es array");
});

Then("la respuesta debe incluir token", async function () {
  assert.ok(this.lastJson?.token, "Falta token en respuesta");
});
