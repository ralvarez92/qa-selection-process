import type { Pet } from './api/PetApi';

declare global {
  namespace Cypress {
    interface Chainable {
      login(username: string, password: string): Chainable<void>;
      createPet(pet?: Pet): Chainable<Pet>;
      deletePet(id: number): Chainable<Response<unknown>>;
    }
  }
}

export {};
