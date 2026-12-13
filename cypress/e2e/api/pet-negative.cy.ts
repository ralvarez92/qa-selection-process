import negativeCases from '../../fixtures/api/pet-negative.json';
import { MAX_RESPONSE_TIME_MS, PetApi } from '../../support/api/PetApi';
import { PetMother } from '../../support/mothers/PetMother';

interface NegativeCase {
  caseId: string;
  name: string;
  method: Cypress.HttpMethod;
  path: string;
  body?: Cypress.RequestBody;
  bodyMother?: string;
  expectedStatus: number;
  swaggerStatus: number;
  expectedMessage?: string;
  expectedBody?: unknown;
}

describe('API PetStore - casos negativos', () => {
  (negativeCases as NegativeCase[]).forEach((row) => {
    it(`${row.caseId} - ${row.name}`, () => {
      const missingId = PetMother.unusedId();
      const run = () => {
        const path = row.path
          .replace('{missingId}', String(missingId))
          .replace('{deletedId}', String(missingId));
        const body = row.bodyMother === 'invalid' ? PetMother.invalid() : row.body;

        PetApi.send(row.method, path, body).then((res) => {
          if (res.status !== row.swaggerStatus) {
            cy.log(
              `Discrepancia Swagger: documenta ${row.swaggerStatus}, la API responde ${res.status}`,
            );
          }
          expect(res.status, 'status code real').to.eq(row.expectedStatus);
          expect(res.duration, 'response time (ms)').to.be.lessThan(MAX_RESPONSE_TIME_MS);
          if (row.expectedMessage) expect(res.body.message).to.eq(row.expectedMessage);
          if (row.expectedBody !== undefined) expect(res.body).to.deep.equal(row.expectedBody);
        });
      };

      if (row.path.includes('{deletedId}')) {
        cy.createPet(PetMother.available({ id: missingId })).then(() => PetApi.remove(missingId));
      }
      cy.then(run);
    });
  });
});
