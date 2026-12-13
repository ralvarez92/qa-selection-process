export type PetStatus = 'available' | 'pending' | 'sold';

export interface Pet {
  id: number;
  name: string;
  category?: { id: number; name: string };
  photoUrls: string[];
  tags?: { id: number; name: string }[];
  status: PetStatus;
}

export const MAX_RESPONSE_TIME_MS = 5000;

export class PetApi {
  static create(pet: Cypress.RequestBody) {
    return this.send('POST', '/pet', pet);
  }

  static getById(id: number | string) {
    return this.send('GET', `/pet/${id}`);
  }

  static update(pet: Cypress.RequestBody) {
    return this.send('PUT', '/pet', pet);
  }

  static findByStatus(status: string) {
    return this.send('GET', `/pet/findByStatus?status=${status}`);
  }

  static remove(id: number | string) {
    return this.send('DELETE', `/pet/${id}`);
  }

  static send(method: Cypress.HttpMethod, path: string, body?: Cypress.RequestBody) {
    return cy.request({
      method,
      url: `${Cypress.expose('apiUrl')}${path}`,
      body,
      failOnStatusCode: false,
    });
  }

  static expectJson(response: Cypress.Response<unknown>, status: number) {
    expect(response.status, 'status code').to.eq(status);
    expect(response.headers['content-type'], 'content-type').to.include('application/json');
    expect(response.duration, 'response time (ms)').to.be.lessThan(MAX_RESPONSE_TIME_MS);
  }

  static expectPetShape(body: Pet) {
    expect(body.id).to.be.a('number');
    expect(body.name).to.be.a('string');
    expect(body.photoUrls).to.be.an('array');
    expect(body.status).to.be.oneOf(['available', 'pending', 'sold']);
  }
}
