import { Pet, PetApi } from './api/PetApi';
import { LoginPage } from './pages/LoginPage';
import { PetMother } from './mothers/PetMother';

Cypress.Commands.add('login', (username: string, password: string) => {
  cy.session(
    [username, password],
    () => {
      new LoginPage().visit().login(username, password);
      cy.url().should('include', '/inventory.html');
    },
    {
      validate: () => {
        cy.getCookie('session-username').should('exist');
      },
    },
  );
});

Cypress.Commands.add('createPet', (pet?: Pet) => {
  const body = pet ?? PetMother.available();
  return PetApi.create(body).then((response) => {
    expect(response.status, 'createPet status').to.eq(200);
    return cy.wrap(body);
  });
});

Cypress.Commands.add('deletePet', (id: number) => {
  return PetApi.remove(id);
});
