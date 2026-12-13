export class LoginPage {
  visit() {
    cy.visit('/');
    return this;
  }

  login(username: string, password: string) {
    if (username) cy.get('[data-test="username"]').type(username);
    if (password) cy.get('[data-test="password"]').type(password, { log: false });
    cy.get('[data-test="login-button"]').click();
  }

  errorMessage() {
    return cy.get('[data-test="error"]');
  }
}
