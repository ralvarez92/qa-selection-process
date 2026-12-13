export class CheckoutOverviewPage {
  itemPrices() {
    return cy.get('[data-test="inventory-item-price"]');
  }

  subtotalLabel() {
    return cy.get('[data-test="subtotal-label"]');
  }

  finish() {
    cy.get('[data-test="finish"]').click();
  }
}
