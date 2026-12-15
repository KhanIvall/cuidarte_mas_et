# language: es
@api @et03
Característica: Control de acceso y funcionalidad API (ET-03)
  Como evaluador de la ET
  Quiero ejecutar casos contra la API local
  Para cerrar hipótesis de auth, RBAC, documentos y auditoría

  Antecedentes:
    Dado que la API está disponible en el ambiente ET

  @H2
  Escenario: No existen endpoints de logout ni refresh
    Cuando consulto "POST" "/autenticacion/logout" sin cuerpo
    Entonces el código HTTP debe ser 404
    Cuando consulto "POST" "/autenticacion/refresh" sin cuerpo
    Entonces el código HTTP debe ser 404

  @H13
  Escenario: Catálogo tipo-examen responde sin autenticación
    Cuando consulto "GET" "/tipo-examen" sin cuerpo
    Entonces el código HTTP debe ser 200
    Y la respuesta debe ser una lista

  @H7
  Escenario: Roles sin token y con token de paciente
    Cuando consulto "GET" "/roles" sin cuerpo
    Entonces el código HTTP debe ser 200
    Dado que inicio sesión API como "paciente"
    Cuando consulto "GET" "/roles" con mi token
    Entonces el código HTTP debe ser 200
    Cuando consulto "POST" "/roles" con cuerpo:
      """
      {"nombre":"rol-et-tmp"}
      """
    Entonces el código HTTP no debe ser 401 ni 403

  @H8
  Escenario: POST auditoría acepta token de paciente y texto arbitrario
    Dado que inicio sesión API como "paciente"
    Cuando consulto "POST" "/auditoria" con cuerpo:
      """
      {"accion":"ET_TEST","detalles":"texto arbitrario de prueba"}
      """
    Entonces el código HTTP debe ser 201

  @H11
  Escenario: Static files documentos sin token
    Cuando consulto "GET" "/files/documentos/" sin cuerpo
    Entonces el código HTTP no debe ser 401 ni 403

  @H14
  Escenario: Paciente no lista pacientes ajenos por API
    Dado que inicio sesión API como "paciente"
    Cuando consulto "GET" "/pacientes" con mi token
    Entonces el código HTTP debe ser 401 o 403

  Escenario: Login correcto e incorrecto
    Cuando intento login API con usuario "admin" y clave "admin"
    Entonces el código HTTP debe ser 200
    Y la respuesta debe incluir token
    Cuando intento login API con usuario "admin" y clave "clave-incorrecta"
    Entonces el código HTTP debe ser 401

  Escenario: Admin lista usuarios y auditoría
    Dado que inicio sesión API como "admin"
    Cuando consulto "GET" "/usuarios" con mi token
    Entonces el código HTTP debe ser 200
    Cuando consulto "GET" "/auditoria" con mi token
    Entonces el código HTTP debe ser 200

  @RF27
  Escenario: RF-2.7 admin edita usuario laboratorio y médico recibe 403
    Dado que inicio sesión API como "admin"
    Y registro un usuario laboratorio API con sufijo único
    Cuando actualizo por API el usuario laboratorio como "admin"
    Entonces el código HTTP debe ser 200
    Dado que inicio sesión API como "medico"
    Cuando actualizo por API el usuario laboratorio como "medico"
    Entonces el código HTTP debe ser 401 o 403

  Escenario: Médico busca paciente por RUT
    Dado que inicio sesión API como "medico"
    Cuando consulto "GET" "/pacientes/buscar/rut/11111111-1" con mi token
    Entonces el código HTTP debe ser 200
