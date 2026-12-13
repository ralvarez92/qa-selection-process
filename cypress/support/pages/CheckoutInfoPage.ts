import { CheckoutData } from '../mothers/CheckoutDataMother';

export class CheckoutInfoPage {
  fillForm(data: CheckoutData) {
    if (data.firstName) cy.get('[data-test="firstName"]').type(data.firstName);
    if (data.lastName) cy.get('[data-test="lastName"]').type(data.lastName);
    if (data.postalCode) cy.get('[data-test="postalCode"]').type(data.postalCode);
    return this;
  }

  continue() {
    cy.get('[data-test="continue"]').click();
  }

  cancel() {
    cy.get('[data-test="cancel"]').click();
  }

  errorMessage() {
    return cy.get('[data-test="error"]');
  }
}
