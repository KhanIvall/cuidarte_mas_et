# language: es
@ui @et04 @selenium @alta-edicion
Característica: Alta y edición por rol (ET-04 ampliación)
  Como evaluador de la ET
  Quiero evidenciar alta y edición de paciente y examen según rol
  Para la defensa y trazabilidad RF-3 / RB-1

  Antecedentes:
    Dado que abro el navegador en el frontend ET

  Escenario: Médico da de alta un paciente nuevo
    Cuando inicio sesión UI como "medico"
    Y doy de alta un paciente de laboratorio con datos únicos
    Entonces debo ver el paciente recién creado en la búsqueda
    Y guardo captura "medico_alta_paciente"

  Escenario: Médico edita un paciente existente
    Cuando inicio sesión UI como "medico"
    Y busco el paciente de laboratorio por RUT
    Y edito el teléfono del paciente a un valor de prueba
    Entonces debo ver el teléfono actualizado en la ficha
    Y guardo captura "medico_edicion_paciente"

  Escenario: Médico crea y edita un examen del paciente
    Cuando inicio sesión UI como "medico"
    Y abro el formulario de nuevo examen
    Y creo un examen de laboratorio para el paciente de prueba
    Entonces debo ver el examen en el listado
    Y guardo captura "medico_alta_examen"
    Cuando edito el diagnóstico del primer examen editable
    Entonces debo ver el título de editar examen o el listado actualizado
    Y guardo captura "medico_edicion_examen"

  Escenario: Admin puede editar paciente existente
    Cuando inicio sesión UI como "admin"
    Y busco el paciente de laboratorio por RUT
    Y edito el teléfono del paciente a un valor de prueba admin
    Entonces debo ver el teléfono actualizado en la ficha
    Y guardo captura "admin_edicion_paciente"

  Escenario: Paciente no opera alta de pacientes ajenos
    Cuando inicio sesión UI como "paciente"
    Y navego a "/pacientes"
    Entonces no debo ver el botón de registrar paciente o no opero el alta
    Y guardo captura "paciente_sin_alta_api"
