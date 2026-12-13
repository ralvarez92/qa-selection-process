import { fakerES as faker } from '@faker-js/faker';
import { Pet } from '../api/PetApi';

export class PetMother {
  static available(overrides: Partial<Pet> = {}): Pet {
    return {
      id: faker.number.int({ min: 1_000_000_000, max: 9_000_000_000 }),
      name: faker.animal.petName(),
      category: { id: faker.number.int({ min: 1, max: 1000 }), name: faker.animal.type() },
      photoUrls: [faker.image.url()],
      tags: [{ id: faker.number.int({ min: 1, max: 1000 }), name: faker.word.noun() }],
      status: 'available',
      ...overrides,
    };
  }

  static sold(overrides: Partial<Pet> = {}): Pet {
    return this.available({ status: 'sold', ...overrides });
  }

  static invalid(): Record<string, unknown> {
    return { id: 'not-a-number', name: faker.number.int(), photoUrls: 'not-an-array' };
  }

  static unusedId(): number {
    return faker.number.int({ min: 9_100_000_000, max: 9_900_000_000 });
  }
}
