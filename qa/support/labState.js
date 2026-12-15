function dvRut(num) {
  let M = 0;
  let S = 1;
  for (; num; num = Math.floor(num / 10)) {
    S = (S + (num % 10) * (9 - (M++ % 6))) % 11;
  }
  return S ? String(S - 1) : "K";
}

function nuevoRutLab() {
  const body = 20000000 + (Date.now() % 70000000);
  return `${body}-${dvRut(body)}`;
}

const state = {
  paciente: null,
  diagnostico: null,
};

function ensurePaciente() {
  if (!state.paciente) {
    state.paciente = {
      rut: nuevoRutLab(),
      primer_nombre: "EtLab",
      apellido_paterno: "Paciente",
      apellido_materno: "Prueba",
      fecha_nacimiento: "1990-05-15",
      email: `etlab.${Date.now()}@test.local`,
      telefono: "+56911110000",
    };
  }
  return state.paciente;
}

module.exports = { state, ensurePaciente, nuevoRutLab };
