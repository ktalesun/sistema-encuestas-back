import { AppService } from './app.service';

describe('AppService', () => {
  it('getHello devuelve un texto no vacío', () => {
    const service = new AppService();
    expect(service.getHello()).toBeTruthy();
    expect(typeof service.getHello()).toBe('string');
  });
});
