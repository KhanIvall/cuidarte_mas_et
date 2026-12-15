# language: es
@ui @et04 @selenium
Característica: Flujos críticos UI por rol (ET-04 Selenium)
  Como evaluador de la ET
  Quiero automatizar los flujos ya descritos en ET-03
  Para evidenciar ejecución ordenada y trazabilidad requisito → caso → resultado

  Antecedentes:
    Dado que abro el navegador en el frontend ET

  Escenario: Login de paciente y llegada a sus resultados
    Cuando inicio sesión UI como "paciente"
    Y navego a "/mis-resultados"
    Entonces la URL actual debe contener "/mis-resultados"
    Y guardo captura "paciente_mis_resultados"

  Escenario: Login de médico, listado de pacientes y exámenes
    Cuando inicio sesión UI como "medico"
    Y navego a "/pacientes"
    Entonces la URL actual debe contener "/pacientes"
    Y guardo captura "medico_pacientes"
    Cuando navego a "/examenes"
    Entonces la URL actual debe contener "/examenes"
    Y guardo captura "medico_examenes"

  Escenario: Login de admin y apertura de usuarios y auditoría
    Cuando inicio sesión UI como "admin"
    Y navego a "/usuarios"
    Entonces la URL actual debe contener "/usuarios"
    Y guardo captura "admin_usuarios"
    Cuando navego a "/auditoria"
    Entonces la URL actual debe contener "/auditoria"
    Y guardo captura "admin_auditoria"

  Escenario: Caso negativo de rol paciente en ruta admin
    Cuando inicio sesión UI como "paciente"
    Y navego a "/usuarios"
    Entonces no debo permanecer autorizado en "/usuarios"
    Y guardo captura "paciente_bloqueado_usuarios"

  Escenario: Logout de interfaz no revoca el token en API
    Cuando inicio sesión UI como "admin"
    Y guardo el token de sesión local
    Y cierro sesión desde la interfaz
    Entonces el token guardado sigue siendo aceptado por "GET" "/auditoria"
    Y guardo captura "logout_sin_revocacion"
