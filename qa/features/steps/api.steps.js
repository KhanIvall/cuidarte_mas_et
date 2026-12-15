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

Given("registro un usuario laboratorio API con sufijo único", async function () {
  const suffix = `gh${Date.now()}`;
  this.labSuffix = suffix;
  const body = {
    nombre_usuario: suffix,
    password: "Test1234",
    correo: `${suffix}@lab.local`,
    rut: "6666666-6",
  };
  const { status, json } = await this.api("POST", "/autenticacion/registro", { body });
  assert.ok(status === 200 || status === 201, `Registro lab falló: ${status}`);
  this.labUserId =
    json?.usuario?.id ?? json?.id ?? json?.user?.id;
  assert.ok(this.labUserId, "Sin id de usuario laboratorio");
});

When("actualizo por API el usuario laboratorio como {string}", async function (rol) {
  const token = this.tokens[rol] || this.currentToken;
  assert.ok(token, `Sin token para rol ${rol}`);
  const correo =
    rol === "admin"
      ? `${this.labSuffix}-edit@lab.local`
      : "medico-no-debe@lab.local";
  await this.api("PUT", `/usuarios/${this.labUserId}`, {
    token,
    body: { correo },
  });
});
