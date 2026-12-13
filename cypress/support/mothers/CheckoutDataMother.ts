import { fakerES as faker } from '@faker-js/faker';

export interface CheckoutData {
  firstName: string;
  lastName: string;
  postalCode: string;
}

export class CheckoutDataMother {
  static valid(overrides: Partial<CheckoutData> = {}): CheckoutData {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      postalCode: faker.location.zipCode(),
      ...overrides,
    };
  }

  static withoutFirstName(): CheckoutData {
    return this.valid({ firstName: '' });
  }

  static withoutLastName(): CheckoutData {
    return this.valid({ lastName: '' });
  }

  static withoutPostalCode(): CheckoutData {
    return this.valid({ postalCode: '' });
  }

  static withEmpty(field: keyof CheckoutData): CheckoutData {
    return this.valid({ [field]: '' });
  }
}
