import { ComponentFixture, TestBed } from '@angular/core/testing';
import { LoginComponent } from './login.component';
import { ReactiveFormsModule } from '@angular/forms';
import { AuthService, LoginResponse } from '../../services/auth.service';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

class MockAuthService {
  login() {
    const fakeResponse: LoginResponse = {
      token:
        'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJuYW1lIjoiSm_Do28gU2lsdmEiLCJpYXQiOjE1MTYyMzkwMjJ9.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c',
      clienteId: 123,
      nome: 'João Silva',
    };
    return of(fakeResponse);
  }
}

class MockRouter {
  navigate(_args: any[]) {}
}

describe('LoginComponent', () => {
  let component: LoginComponent;
  let fixture: ComponentFixture<LoginComponent>;
  let authService: AuthService;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ReactiveFormsModule, LoginComponent],
      providers: [
        { provide: AuthService, useClass: MockAuthService },
        { provide: Router, useClass: MockRouter },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(LoginComponent);
    component = fixture.componentInstance;
    authService = TestBed.inject(AuthService);
    router = TestBed.inject(Router);
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('form deve iniciar inválido', () => {
    expect(component.loginForm.invalid).toBeTrue();
  });

  it('não deve chamar AuthService.login se o formulário estiver inválido', () => {
    const loginSpy = spyOn(authService, 'login').and.callThrough();

    component.onSubmit();

    expect(loginSpy).not.toHaveBeenCalled();
  });

  it('deve chamar AuthService.login com email e senha do endpoint real', () => {
    const loginSpy = spyOn(authService, 'login').and.callThrough();

    component.loginForm.setValue({
      email: 'cliente@exemplo.com',
      senha: '123456',
    });

    component.onSubmit();

    expect(loginSpy).toHaveBeenCalledWith({
      email: 'cliente@exemplo.com',
      senha: '123456',
    });
  });

  it('deve navegar para /dashboard ao logar com sucesso', () => {
    const routerSpy = spyOn(router, 'navigate');

    component.loginForm.setValue({
      email: 'cliente@exemplo.com',
      senha: '123456',
    });

    component.onSubmit();

    expect(routerSpy).toHaveBeenCalledWith(['/dashboard']);
  });

  it('deve mostrar mensagem de erro se o login falhar', () => {
    spyOn(authService, 'login').and.returnValue(
      throwError(() => new Error('Credenciais inválidas'))
    );

    component.loginForm.setValue({
      email: 'cliente@exemplo.com',
      senha: '123456',
    });

    component.onSubmit();

    expect(component.errorMessage).toBe('E-mail ou senha incorretos.');
    expect(component.loading).toBeFalse();
  });
});
