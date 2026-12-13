# QA Automation – Cypress + TypeScript (SauceDemo E2E + PetStore API)

Proyecto único de automatización con **Cypress y TypeScript** que contiene dos suites independientes:

- **E2E:** flujo de compra en [SauceDemo](https://www.saucedemo.com/) (login → 2 productos → carrito → checkout → confirmación) más casos negativos.
- **API:** CRUD de mascotas en [PetStore](https://petstore.swagger.io/) (`https://petstore.swagger.io/v2`) con variables encadenadas y casos negativos.

Después de cada ejecución se regenera automáticamente la [matriz de pruebas](docs/matriz-de-pruebas.md).

> **Repositorio:** `https://github.com/ralvarez92/qa-selection-process/tree/main`

---

## 1. Por qué se eligieron estas opciones

### E2E: SauceDemo (opción 2)

- Sitio estable y predecible, pensado para práctica de automatización: casi no hay ruido de _flakiness_.
- Expone atributos `data-test`, que son selectores robustos y no dependen de clases CSS ni de la estructura del DOM.
- Permite demostrar POM, DDT y aserciones reales (precios, subtotal, mensajes de error) sin trucos.
- Tiene un flujo completo con login y una confirmación verificable ("Thank you for your order!").

**Por qué no las otras opciones:** Demoblaze es inestable (tiempos de carga variables y datos compartidos que cambian), lo que genera pruebas intermitentes; OpenCart es lento y más complejo de levantar y mantener para el alcance pedido.

### API: PetStore, mascotas (opción 2)

- CRUD más variado: `POST`, `GET` por ID, `PUT` y `GET` con _query param_ (`findByStatus`).
- Permite encadenar variables entre pasos (el `id` generado), validar arreglos en la respuesta y probar casos negativos.
- Encaja con lo pedido: entradas, salidas, tests y variables.

**Por qué no las otras opciones:** la opción 1 de APIs ofrece menos variedad de operaciones; la opción 3 tiene un riesgo mayor de consistencia entre datos y respuestas.

---

## 2. Patrones de diseño aplicados

| Patrón                | Dónde se ve                                                                                                                                             | Para qué                                                                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| **Page Object Model** | `cypress/support/pages/` (`LoginPage`, `InventoryPage`, `CartPage`, `CheckoutInfoPage`, `CheckoutOverviewPage`, `CheckoutCompletePage`)                 | Los selectores viven solo en las páginas; los tests nunca usan selectores directos.            |
| **Object Mother**     | `cypress/support/mothers/` (`CheckoutDataMother.valid()`, `.withoutFirstName()`, `.withEmpty(campo)`; `PetMother.available()`, `.sold()`, `.invalid()`) | Objetos de prueba listos por escenario, con parámetro opcional de sobrescritura (`overrides`). |
| **DDT**               | `cypress/fixtures/**` + `forEach` en `negative-cases.cy.ts` y `pet-negative.cy.ts` (un `it` por fila)                                                   | Datos de entrada y resultados esperados fuera del código.                                      |
| **Faker**             | `@faker-js/faker` con locale español (`fakerES`) dentro de los Mothers                                                                                  | Nombre, apellido y código postal (E2E); id, nombre y categoría de la mascota (API).            |
| **Comandos custom**   | `cypress/support/commands.ts` y tipos en `cypress/support/index.d.ts`: `cy.login()` (con `cy.session`), `cy.createPet()`, `cy.deletePet()`              | Reutilizar pasos comunes y mantener los tests cortos.                                          |

**Por qué no se usó Builder:** los objetos de prueba tienen pocos campos y los Mothers con `overrides` ya cubren las variaciones. Un Builder sería sobreingeniería. Tampoco se usaron Screenplay ni factorías abstractas.

---

## 3. Tecnologías y versiones

| Herramienta       | Versión usada                            |
| ----------------- | ---------------------------------------- |
| Node.js           | 24.22.1 (se requiere >= 20)              |
| npm               | 11.19.1                                  |
| Cypress           | 16.5.1                                   |
| TypeScript        | 6.0.3 (modo `strict`)                    |
| @faker-js/faker   | 10.6.0                                   |
| ESLint / Prettier | 10.17.0 / 3.10.2                         |
| tsx               | 4.23.16 (ejecuta el script de la matriz) |

## 4. Requisitos previos e instalación

1. Node.js >= 20 y npm (`node -v`, `npm -v`).
2. Acceso a internet (las pruebas usan sitios públicos reales).
3. Chrome instalado si quieres usar `--browser chrome` (Electron viene con Cypress).

```bash
npm install
```

> Con npm reciente, el _postinstall_ de Cypress puede quedar bloqueado (aviso `install-scripts`). Si al ejecutar sale _"Cypress binary is missing"_, ejecuta `npx cypress install` una vez.

## 5. Estructura del proyecto

```
.
├── cypress/
│   ├── e2e/
│   │   ├── saucedemo/        # purchase-flow.cy.ts, negative-cases.cy.ts
│   │   └── api/              # pet-crud.cy.ts, pet-negative.cy.ts
│   ├── fixtures/
│   │   ├── saucedemo/        # users, products, messages, checkout-negative (JSON)
│   │   └── api/              # pet-data, pet-negative (JSON)
│   └── support/
│       ├── pages/            # Page Objects (E2E)
│       ├── mothers/          # Object Mothers (E2E y API)
│       ├── api/PetApi.ts     # cliente de la API + aserciones comunes + umbral de tiempo
│       ├── commands.ts       # cy.login, cy.createPet, cy.deletePet
│       ├── e2e.ts            # archivo de soporte
│       └── index.d.ts        # tipos de los comandos custom
├── docs/matriz-de-pruebas.md # generada automáticamente (versionada)
├── scripts/generate-test-matrix.ts
├── cypress.config.ts         # config + evento after:run que vuelca resultados
├── conclusions.md            # hallazgos
└── .test-results/            # JSON temporales (ignorados por git)
```

## 6. Cómo ejecutar

| Comando                                                 | Qué hace                                                      |
| ------------------------------------------------------- | ------------------------------------------------------------- |
| `npm install`                                           | Instala dependencias.                                         |
| `npm run cy:open`                                       | Abre Cypress en modo interactivo (elige E2E y luego el spec). |
| `npm run test:e2e`                                      | Solo la suite E2E de SauceDemo, headless.                     |
| `npm run test:api`                                      | Solo la suite API de PetStore, headless.                      |
| `npm run test:all`                                      | Ambas suites, headless.                                       |
| `npx cypress run --spec cypress/e2e/api/pet-crud.cy.ts` | Un spec específico.                                           |
| `npm run test:e2e -- --browser chrome`                  | Navegador específico (`chrome`, `electron`).                  |
| `npm run matrix`                                        | Regenera la matriz desde los últimos resultados guardados.    |
| `npm run lint`                                          | ESLint + Prettier (`npm run format` aplica el formato).       |
| `npm run typecheck`                                     | Verificación de tipos con `tsc`.                              |

Cada ejecución headless regenera la matriz sola (ver sección 7).

**Evidencias:** videos en `cypress/videos/`, capturas de fallos en `cypress/screenshots/` y la matriz en `docs/matriz-de-pruebas.md`.
Los videos y capturas **no se versionan** en el repositorio (están en `.gitignore`); se incluyen en el `.zip` de entrega. El `.zip` se arma a mano, excluyendo `node_modules` y `.git`.

## 7. Matriz de pruebas

- Archivo: [`docs/matriz-de-pruebas.md`](docs/matriz-de-pruebas.md).
- **Cómo se genera:** el evento `after:run` de `cypress.config.ts` guarda los resultados en `.test-results/latest.json` y llama a `scripts/generate-test-matrix.ts`, que los combina con el estado previo (`.test-results/state.json`) y escribe el Markdown. Ejecutar una suite no borra los resultados de la otra; el script es idempotente y tolera que falte una suite.
- **Cómo leerla:** cabecera con resumen por suite (total, pasados, fallidos, omitidos, última ejecución), una tabla por suite (`ID | Suite | Caso | Tipo | Resultado | Duración | Fecha y hora`) y un historial de las últimas 5 ejecuciones.
- Los IDs (`E2E-001`, `API-001`…) están en el título de cada `it` (o en el campo `caseId` de los fixtures).
- Fechas en **America/Guayaquil (UTC-05:00)**, formato `YYYY-MM-DD HH:mm:ss`.
- El "Tipo" se deduce del spec: `negative-cases` y `pet-negative` son Negativos; el resto Positivos.
- El historial vive en `.test-results/` (no versionado): en un clon nuevo empieza vacío y, al ejecutar solo una suite, la otra sección aparece como "Sin ejecutar".

## 8. Datos de prueba

- **Fixtures (`cypress/fixtures`)**: datos fijos (usuarios públicos de SauceDemo, productos y precios, mensajes esperados) y las filas de los casos negativos (DDT).
- **Object Mothers**: construyen objetos listos (`CheckoutDataMother`, `PetMother`) combinando Faker con `overrides`.
- **Faker**: datos dinámicos en español. Los IDs de mascota se generan en el rango 1.000.000.000–9.000.000.000 para evitar colisiones en la API compartida.
- Las credenciales de SauceDemo son públicas; no hay secretos en el repositorio.
- Umbral de tiempo de respuesta de la API: constante `MAX_RESPONSE_TIME_MS = 5000` en `cypress/support/api/PetApi.ts`. Es un umbral holgado porque la API pública es compartida y a veces lenta.
- Reintento de `findByStatus`: hasta 5 intentos con 2 s de espera (la API puede tener consistencia eventual).

## 9. Solución de problemas

- **PetStore lenta o con errores 5xx intermitentes:** reintenta; si persiste, sube `MAX_RESPONSE_TIME_MS`.
- **Fallo de red / `cy.visit()` falla:** verifica acceso a `saucedemo.com` y `petstore.swagger.io`, proxy o VPN.
- **`Cypress binary is missing`:** ejecuta `npx cypress install`.
- **Versión de Node:** usa Node >= 20 (probado con 24).
- **La matriz no se actualiza:** ejecuta `npm run matrix` y revisa que exista `.test-results/latest.json`.
- **`cy.visit('/inventory.html')` da 404:** SauceDemo responde 404 a enlaces profundos aunque sirve la aplicación; por eso `InventoryPage.visit()` usa `failOnStatusCode: false`.

## 10. Limitaciones conocidas

- Las pruebas dependen de sitios públicos de terceros; un cambio o caída externa puede romperlas.
- La API de PetStore es compartida y sus datos son visibles para todos; las mascotas de prueba se eliminan al final.
- Los casos negativos de API y el de carrito vacío **documentan el comportamiento real**, que difiere de la documentación Swagger (ver `conclusions.md`); si el servicio se corrige, esas aserciones deberán actualizarse en los fixtures.
- El historial de la matriz no se versiona.
- Decisión menor: los mensajes de los títulos de los tests están en español y los usuarios de login negativo se guardan en `users.json` para no crear fixtures adicionales a los pedidos.

## 11. Conclusiones

Los hallazgos y conclusiones de la ejecución (diferencias entre el comportamiento real y la documentación, casos observados, etc.) están en [`conclusions.md`](conclusions.md).
