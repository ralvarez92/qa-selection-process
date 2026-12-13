import messages from '../../fixtures/saucedemo/messages.json';
import products from '../../fixtures/saucedemo/products.json';
import users from '../../fixtures/saucedemo/users.json';
import { LoginPage } from '../../support/pages/LoginPage';
import { CartPage } from '../../support/pages/CartPage';
import { CheckoutCompletePage } from '../../support/pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '../../support/pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../../support/pages/CheckoutOverviewPage';
import { InventoryPage } from '../../support/pages/InventoryPage';
import { CheckoutDataMother } from '../../support/mothers/CheckoutDataMother';

describe('SauceDemo - flujo de compra', () => {
  const inventory = new InventoryPage();
  const cart = new CartPage();
  const checkoutInfo = new CheckoutInfoPage();
  const overview = new CheckoutOverviewPage();
  const complete = new CheckoutCompletePage();

  it('E2E-005 - compra completa de dos productos hasta la confirmación', () => {
    const [first, second] = products.purchase;
    const subtotal = first.price + second.price;

    cy.login(users.standard.username, users.standard.password);
    inventory.visit().addToCart(first.slug).addToCart(second.slug);
    inventory.cartBadge().should('have.text', '2');
    inventory.openCart();

    cart.items().should('have.length', 2);
    cart.itemNames().then(($names) => {
      expect([...$names].map((el) => el.innerText)).to.have.members([first.name, second.name]);
    });
    cart.itemPrices().then(($prices) => {
      const prices = [...$prices].map((el) => el.innerText);
      expect(prices).to.have.members([`$${first.price}`, `$${second.price}`]);
    });
    cart.itemQuantities().each(($qty) => expect($qty.text()).to.eq('1'));
    cart.checkout();

    checkoutInfo.fillForm(CheckoutDataMother.valid()).continue();

    overview.itemPrices().should('have.length', 2);
    overview.subtotalLabel().should('contain.text', `$${subtotal.toFixed(2)}`);
    overview.finish();

    // The page renders "Thank you for your order!" and CSS uppercases it, so compare case-insensitively.
    complete
      .header()
      .invoke('text')
      .should((text) => expect(text.toLowerCase()).to.eq(messages.orderConfirmation.toLowerCase()));
  });

  it('E2E-001 - login exitoso con standard_user muestra la página de inventario', () => {
    new LoginPage().visit().login(users.standard.username, users.standard.password);

    cy.url().should('include', '/inventory.html');
    inventory.title().should('have.text', 'Products');
    inventory.items().should('have.length.greaterThan', 0);
  });

  it('E2E-002 - agregar y quitar un producto actualiza el contador del carrito', () => {
    const [product] = products.purchase;

    cy.login(users.standard.username, users.standard.password);
    inventory.visit().addToCart(product.slug);
    inventory.cartBadge().should('have.text', '1');

    inventory.removeFromCart(product.slug);
    inventory.cartBadge().should('not.exist');
  });

  it('E2E-003 - "Continue Shopping" desde el carrito vuelve al inventario', () => {
    const [product] = products.purchase;

    cy.login(users.standard.username, users.standard.password);
    inventory.visit().addToCart(product.slug).openCart();
    cy.url().should('include', '/cart.html');

    cart.continueShopping();

    cy.url().should('include', '/inventory.html');
    inventory.title().should('have.text', 'Products');
    inventory.cartBadge().should('have.text', '1');
  });

  it('E2E-004 - cancelar el checkout regresa al carrito conservando el producto', () => {
    const [product] = products.purchase;

    cy.login(users.standard.username, users.standard.password);
    inventory.visit().addToCart(product.slug).openCart();
    cart.checkout();
    cy.url().should('include', '/checkout-step-one.html');

    checkoutInfo.cancel();

    cy.url().should('include', '/cart.html');
    cart.items().should('have.length', 1);
    cart.itemNames().should('have.text', product.name);
  });
});
