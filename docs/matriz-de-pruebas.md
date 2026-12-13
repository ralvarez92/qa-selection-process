# Matriz de pruebas

> Generada automáticamente por `scripts/generate-test-matrix.ts`. Fechas en America/Guayaquil (UTC-05:00). No editar a mano.

## Resumen

| Suite | Total | ✅ Pasados | ❌ Fallidos | ⏭️ Omitidos | Última ejecución |
|---|---|---|---|---|---|
| E2E (SauceDemo) | 13 | 13 | 0 | 0 | 2026-12-13 16:56:09 |
| API (PetStore) | 11 | 11 | 0 | 0 | 2026-12-13 16:56:02 |

## E2E (SauceDemo)

| ID | Suite | Caso de prueba | Tipo | Resultado | Duración | Fecha y hora de ejecución |
|---|---|---|---|---|---|---|
| E2E-001 | E2E | login exitoso con standard_user muestra la página de inventario | Positivo | ✅ Pasó | 0.51 s | 2026-12-13 16:56:18 |
| E2E-002 | E2E | agregar y quitar un producto actualiza el contador del carrito | Positivo | ✅ Pasó | 0.36 s | 2026-12-13 16:56:18 |
| E2E-003 | E2E | "Continue Shopping" desde el carrito vuelve al inventario | Positivo | ✅ Pasó | 0.49 s | 2026-12-13 16:56:18 |
| E2E-004 | E2E | cancelar el checkout regresa al carrito conservando el producto | Positivo | ✅ Pasó | 0.55 s | 2026-12-13 16:56:18 |
| E2E-005 | E2E | compra completa de dos productos hasta la confirmación | Positivo | ✅ Pasó | 1.86 s | 2026-12-13 16:56:18 |
| E2E-006 | E2E | checkout con el carrito vacío (comportamiento observado) | Negativo | ✅ Pasó | 1.01 s | 2026-12-13 16:56:09 |
| E2E-007 | E2E | login con credenciales invalidas muestra error | Negativo | ✅ Pasó | 1.36 s | 2026-12-13 16:56:09 |
| E2E-008 | E2E | login con usuario bloqueado muestra error | Negativo | ✅ Pasó | 0.48 s | 2026-12-13 16:56:09 |
| E2E-009 | E2E | login con usuario vacio muestra error | Negativo | ✅ Pasó | 0.33 s | 2026-12-13 16:56:09 |
| E2E-010 | E2E | login con password vacio muestra error | Negativo | ✅ Pasó | 0.34 s | 2026-12-13 16:56:09 |
| E2E-011 | E2E | checkout sin nombre muestra error | Negativo | ✅ Pasó | 1.41 s | 2026-12-13 16:56:09 |
| E2E-012 | E2E | checkout sin apellido muestra error | Negativo | ✅ Pasó | 0.81 s | 2026-12-13 16:56:09 |
| E2E-013 | E2E | checkout sin codigo postal muestra error | Negativo | ✅ Pasó | 0.83 s | 2026-12-13 16:56:09 |

### Historial reciente (E2E (SauceDemo))

| Fecha y hora | Total | ✅ Pasados | ❌ Fallidos |
|---|---|---|---|
| 2026-12-13 16:56:09 | 13 | 13 | 0 |
| 2026-12-13 16:54:50 | 13 | 13 | 0 |
| 2026-12-13 16:52:08 | 13 | 13 | 0 |
| 2026-12-13 16:49:26 | 5 | 5 | 0 |
| 2026-12-13 16:46:47 | 9 | 9 | 0 |

## API (PetStore)

| ID | Suite | Caso de prueba | Tipo | Resultado | Duración | Fecha y hora de ejecución |
|---|---|---|---|---|---|---|
| API-001 | API | crear una mascota (POST /pet) | Positivo | ✅ Pasó | 0.77 s | 2026-12-13 16:56:02 |
| API-002 | API | consultar la mascota por ID (GET /pet/{id}) | Positivo | ✅ Pasó | 0.13 s | 2026-12-13 16:56:02 |
| API-003 | API | actualizar nombre y estatus a sold (PUT /pet) | Positivo | ✅ Pasó | 0.13 s | 2026-12-13 16:56:02 |
| API-004 | API | consultar por estatus sold (GET /pet/findByStatus) | Positivo | ✅ Pasó | 0.26 s | 2026-12-13 16:56:02 |
| API-005 | API | eliminar la mascota (DELETE /pet/{id}) | Positivo | ✅ Pasó | 0.48 s | 2026-12-13 16:56:02 |
| API-006 | API | GET con ID inexistente | Negativo | ✅ Pasó | 0.16 s | 2026-12-13 16:56:06 |
| API-007 | API | GET con ID no numerico | Negativo | ✅ Pasó | 0.15 s | 2026-12-13 16:56:06 |
| API-008 | API | POST con tipos incorrectos (id texto, name numerico) | Negativo | ✅ Pasó | 0.14 s | 2026-12-13 16:56:06 |
| API-009 | API | POST con cuerpo generado por PetMother.invalid() | Negativo | ✅ Pasó | 0.12 s | 2026-12-13 16:56:06 |
| API-010 | API | GET findByStatus con estatus no valido | Negativo | ✅ Pasó | 0.13 s | 2026-12-13 16:56:06 |
| API-011 | API | DELETE de una mascota ya eliminada | Negativo | ✅ Pasó | 0.33 s | 2026-12-13 16:56:06 |

### Historial reciente (API (PetStore))

| Fecha y hora | Total | ✅ Pasados | ❌ Fallidos |
|---|---|---|---|
| 2026-12-13 16:56:02 | 11 | 11 | 0 |
| 2026-12-13 16:46:40 | 11 | 11 | 0 |
| 2026-12-13 16:20:12 | 11 | 11 | 0 |
| 2026-12-13 16:02:16 | 11 | 11 | 0 |
| 2026-12-13 16:01:44 | 11 | 11 | 0 |
