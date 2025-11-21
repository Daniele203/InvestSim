import { TestBed } from '@angular/core/testing';
import { AuthService } from './auth.service';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { environment } from '../../environments/environment';

describe('AuthService', () => {
  let service: AuthService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [AuthService],
    });

    service = TestBed.inject(AuthService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('should call the login endpoint with correct params', () => {
    const mockResponse = {
      id: 1,
      email: 'cliente@exemplo.com',
      senha: '123456',
      clienteId: 123,
      nome: 'João Silva',
      token: 'fake-token',
    };

    service
      .login({ email: 'cliente@exemplo.com', senha: '123456' })
      .subscribe((data) => {
        expect(data.token).toBe('fake-token');
        expect(data.clienteId).toBe(123);
        expect(data.nome).toBe('João Silva');
      });

    const req = httpMock.expectOne(
      `${environment.apiUrl}/usuarios?email=cliente@exemplo.com&senha=123456`
    );

    expect(req.request.method).toBe('GET');

    req.flush([mockResponse]);
  });
});
