export class CartPage {
  items() {
    return cy.get('[data-test="inventory-item"]');
  }

  itemNames() {
    return cy.get('[data-test="inventory-item-name"]');
  }

  itemPrices() {
    return cy.get('[data-test="inventory-item-price"]');
  }

  itemQuantities() {
    return cy.get('[data-test="item-quantity"]');
  }

  continueShopping() {
    cy.get('[data-test="continue-shopping"]').click();
  }

  checkout() {
    cy.get('[data-test="checkout"]').click();
  }
}
