# Conclusiones y hallazgos

Resultados reales de las ejecuciones realizadas el 2026-12-13 (zona America/Guayaquil). Detalle por caso en [`docs/matriz-de-pruebas.md`](docs/matriz-de-pruebas.md).

## 1. Resultados globales

| Suite         | Casos | Pasados | Fallidos |
| ------------- | ----- | ------- | -------- |
| E2E SauceDemo | 9     | 9       | 0        |
| API PetStore  | 11    | 11      | 0        |
| **Total**     | 20    | 20      | 0        |

El flujo E2E completo (login → 2 productos → carrito → checkout → confirmación) y el flujo API completo (crear → consultar → actualizar a `sold` → buscar por estatus → eliminar) pasan. Los casos negativos pasan porque sus aserciones **reflejan el comportamiento real** observado, no el documentado.

## 2. Discrepancias entre Swagger y la API real

| Caso    | Entrada                                  | Swagger documenta | La API responde real                                                                                         |
| ------- | ---------------------------------------- | ----------------- | ------------------------------------------------------------------------------------------------------------ |
| API-006 | `GET /pet/{id inexistente}`              | 404               | 404 `{"code":1,"type":"error","message":"Pet not found"}`                                                    |
| API-007 | `GET /pet/abc`                           | 400               | **404** `java.lang.NumberFormatException: For input string: "abc"` (se filtra una excepción interna de Java) |
| API-008 | `POST /pet` con tipos incorrectos        | 405               | **500** `"something bad happened"`                                                                           |
| API-009 | `POST /pet` con `PetMother.invalid()`    | 405               | **500** `"something bad happened"`                                                                           |
| API-010 | `GET /pet/findByStatus?status=no_valido` | 400               | **200** con arreglo vacío `[]`                                                                               |
| API-011 | `DELETE` de una mascota ya eliminada     | 404               | 404 con cuerpo vacío (y `Content-Type` no JSON)                                                              |

Otros comportamientos:

- `POST /pet` acepta el `id` enviado por el cliente (por eso los IDs se generan dinámicamente).
- La entrada inválida produce errores de servidor (500) en lugar de errores de cliente (4xx).
- Un `DELETE` exitoso devuelve `{"code":200,"type":"unknown","message":"<id>"}`: el `id` va dentro de `message`.

## 3. Tiempos de respuesta observados

- API: entre ~110 ms y ~750 ms por llamada en las ejecuciones con Cypress (la primera, el `POST`, fue la más lenta). Con `curl` aislado se vieron picos de ~2,2 s. El umbral definido es 5000 ms (`MAX_RESPONSE_TIME_MS`) y no se superó.
- E2E: cada caso entre ~0,4 s y ~2 s; el flujo completo, ~2 s. En una ejecución el primer test tardó ~11 s por la carga inicial del sitio (arranque en frío).

## 4. Flakiness y mitigación

- **`findByStatus` y consistencia eventual:** se implementó un reintento controlado (máx. 5 intentos, 2 s entre ellos, sin `cy.wait`). En las ejecuciones realizadas **no fue necesario**: la mascota apareció en el primer intento (API-004 ≈ 165 ms).
- **Enlace profundo en SauceDemo:** `cy.visit('/inventory.html')` falló al inicio porque el servidor responde 404 (aunque sirve la aplicación). Se mitigó con `failOnStatusCode: false` en `InventoryPage.visit()`.
- `retries` de Cypress en modo `run` = 1 para absorber fallos de red puntuales; no hubo reintentos en la ejecución final.
- Binario de Cypress: con npm reciente el _postinstall_ queda bloqueado; hay que ejecutar `npx cypress install` una vez.

## 5. Checkout con carrito vacío (E2E-006)

Comportamiento **observado**: SauceDemo **permite** completar el checkout con el carrito vacío. Tras ir al carrito vacío, pulsar _Checkout_ y completar los datos, se llega al resumen y al finalizar aparece la pantalla de confirmación. No hay ninguna validación que lo impida. La prueba documenta este comportamiento (el sitio es una aplicación de práctica; en un sistema real sería un defecto).

## 6. Mensajes del sitio verificados (SauceDemo)

Credenciales inválidas, usuario bloqueado, usuario vacío, password vacío y los tres campos obligatorios del checkout muestran los mensajes esperados guardados en los fixtures. El encabezado de confirmación se renderiza como "Thank you for your order!" y el CSS lo muestra en mayúsculas; la prueba lo compara sin distinguir mayúsculas.

## 7. Recomendaciones

1. Que la API valide la entrada y devuelva 400/405 según Swagger en lugar de 500, y no exponga excepciones internas (`NumberFormatException`).
2. Que `findByStatus` rechace estatus no válidos con 400 en vez de devolver `[]`.
3. Alinear `DELETE` repetido para que devuelva un cuerpo JSON coherente con el resto de errores.
4. En SauceDemo, bloquear el checkout con carrito vacío y servir 200 en las rutas internas.
5. Para una ejecución en CI: usar una API propia o un _mock_ para las pruebas de la capa de API, y mantener las pruebas contra el servicio público como _smoke_ programado.
