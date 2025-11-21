import { LoginRequest, LoginResponse } from './auth.model';

describe('Auth models', () => {
  it('should create a LoginRequest object', () => {
    const req: LoginRequest = {
      email: 'cliente@exemplo.com',
      senha: '123456',
    };

    expect(req).toBeTruthy();
  });

  it('should create a LoginResponse object', () => {
    const res: LoginResponse = {
      token: 'jwt-token-aqui',
      clienteId: 123,
    };

    expect(res).toBeTruthy();
  });
});
