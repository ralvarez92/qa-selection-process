import petData from '../../fixtures/api/pet-data.json';
import { Pet, PetApi } from '../../support/api/PetApi';
import { PetMother } from '../../support/mothers/PetMother';

const SEARCH_ATTEMPTS = 5;
const SEARCH_INTERVAL_MS = 2000;

describe('API PetStore - flujo CRUD de mascotas', () => {
  const pet: Pet = PetMother.available({ status: petData.initialStatus as Pet['status'] });
  const updatedName = `${petData.updatedNamePrefix} ${pet.name}`;

  after(() => {
    cy.deletePet(pet.id);
  });

  it('API-001 - crear una mascota (POST /pet)', () => {
    PetApi.create(pet).then((res) => {
      PetApi.expectJson(res, 200);
      PetApi.expectPetShape(res.body);
      expect(res.body).to.include({ id: pet.id, name: pet.name, status: pet.status });
      expect(res.body.category).to.deep.equal(pet.category);
      expect(res.body.photoUrls).to.deep.equal(pet.photoUrls);
    });
  });

  it('API-002 - consultar la mascota por ID (GET /pet/{id})', () => {
    PetApi.getById(pet.id).then((res) => {
      PetApi.expectJson(res, 200);
      PetApi.expectPetShape(res.body);
      expect(res.body).to.deep.include({ id: pet.id, name: pet.name, status: pet.status });
      expect(res.body.category).to.deep.equal(pet.category);
      expect(res.body.tags).to.deep.equal(pet.tags);
    });
  });

  it('API-003 - actualizar nombre y estatus a sold (PUT /pet)', () => {
    PetApi.update({ ...pet, name: updatedName, status: petData.updatedStatus }).then((res) => {
      PetApi.expectJson(res, 200);
      PetApi.expectPetShape(res.body);
      expect(res.body).to.include({ id: pet.id, name: updatedName, status: 'sold' });
    });
  });

  it('API-004 - consultar por estatus sold (GET /pet/findByStatus)', () => {
    const search = (attempt: number): void => {
      PetApi.findByStatus('sold').then((res) => {
        PetApi.expectJson(res, 200);
        expect(res.body).to.be.an('array');
        const found = (res.body as Pet[]).find((p) => p.id === pet.id);
        if (!found && attempt < SEARCH_ATTEMPTS) {
          cy.log(`Mascota aún no visible en findByStatus (intento ${attempt})`);
          // Eventual consistency of the shared public API; cy.wait is avoided on purpose.
          cy.then(() => Cypress.Promise.delay(SEARCH_INTERVAL_MS)).then(() => search(attempt + 1));
          return;
        }
        expect(found, `mascota ${pet.id} en findByStatus tras ${attempt} intento(s)`).to.not.equal(
          undefined,
        );
        expect(found?.name).to.eq(updatedName);
        (res.body as Pet[]).forEach((p) => expect(p.status).to.eq('sold'));
      });
    };
    search(1);
  });

  it('API-005 - eliminar la mascota (DELETE /pet/{id})', () => {
    PetApi.remove(pet.id).then((res) => {
      PetApi.expectJson(res, 200);
      expect(res.body).to.include({ code: 200, message: String(pet.id) });
      PetApi.getById(pet.id).its('status').should('eq', 404);
    });
  });
});
