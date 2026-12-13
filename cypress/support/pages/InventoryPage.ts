export class InventoryPage {
  visit() {
    // The host answers 404 for deep links and serves the SPA anyway.
    cy.visit('/inventory.html', { failOnStatusCode: false });
    return this;
  }

  addToCart(slug: string) {
    cy.get(`[data-test="add-to-cart-${slug}"]`).click();
    return this;
  }

  removeFromCart(slug: string) {
    cy.get(`[data-test="remove-${slug}"]`).click();
    return this;
  }

  title() {
    return cy.get('[data-test="title"]');
  }

  items() {
    return cy.get('[data-test="inventory-item"]');
  }

  cartBadge() {
    return cy.get('[data-test="shopping-cart-badge"]');
  }

  openCart() {
    cy.get('[data-test="shopping-cart-link"]').click();
  }
}
