import checkoutNegative from '../../fixtures/saucedemo/checkout-negative.json';
import messages from '../../fixtures/saucedemo/messages.json';
import products from '../../fixtures/saucedemo/products.json';
import users from '../../fixtures/saucedemo/users.json';
import { CartPage } from '../../support/pages/CartPage';
import { CheckoutCompletePage } from '../../support/pages/CheckoutCompletePage';
import { CheckoutInfoPage } from '../../support/pages/CheckoutInfoPage';
import { CheckoutOverviewPage } from '../../support/pages/CheckoutOverviewPage';
import { InventoryPage } from '../../support/pages/InventoryPage';
import { LoginPage } from '../../support/pages/LoginPage';
import { CheckoutData, CheckoutDataMother } from '../../support/mothers/CheckoutDataMother';

describe('SauceDemo - casos negativos', () => {
  const inventory = new InventoryPage();
  const cart = new CartPage();
  const checkoutInfo = new CheckoutInfoPage();

  describe('login', () => {
    users.loginNegative.forEach((row) => {
      it(`${row.caseId} - ${row.name}`, () => {
        const login = new LoginPage();
        login.visit().login(row.username, row.password);
        login
          .errorMessage()
          .should('have.text', messages[row.expectedMessageKey as keyof typeof messages]);
      });
    });
  });

  describe('checkout', () => {
    beforeEach(() => {
      cy.login(users.standard.username, users.standard.password);
    });

    checkoutNegative.forEach((row) => {
      it(`${row.caseId} - ${row.name}`, () => {
        inventory.visit().addToCart(products.purchase[0].slug);
        inventory.openCart();
        cart.checkout();
        checkoutInfo.fillForm(CheckoutDataMother.withEmpty(row.emptyField as keyof CheckoutData));
        checkoutInfo.continue();
        checkoutInfo.errorMessage().should('have.text', row.expectedMessage);
      });
    });

    it('E2E-006 - checkout con el carrito vacío (comportamiento observado)', () => {
      inventory.visit().openCart();
      cart.items().should('have.length', 0);
      cart.checkout();
      checkoutInfo.fillForm(CheckoutDataMother.valid()).continue();
      new CheckoutOverviewPage().finish();
      new CheckoutCompletePage().header().should('exist');
    });
  });
});
