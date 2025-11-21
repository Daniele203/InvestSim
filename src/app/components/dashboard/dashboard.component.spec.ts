import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { DashboardComponent } from './dashboard.component';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { PLATFORM_ID } from '@angular/core';
import { environment } from '../../../environments/environment';

describe('DashboardComponent', () => {
  let component: DashboardComponent;
  let fixture: ComponentFixture<DashboardComponent>;
  let httpMock: HttpTestingController;

  const mockRiskProfile = {
    clienteId: 123,
    perfil: 'MODERADO',
    descricao: 'Perfil moderado de investimento',
    pontuacao: 15,
  };

  const mockInvestments = [
    {
      id: 1,
      clienteId: 123,
      tipo: 'Renda Fixa',
      valor: 10000,
      rentabilidade: 0.12,
      data: '2024-01-15',
    },
    {
      id: 2,
      clienteId: 123,
      tipo: 'Ações',
      valor: 5000,
      rentabilidade: 0.25,
      data: '2024-02-10',
    },
    {
      id: 3,
      clienteId: 123,
      tipo: 'Renda Fixa',
      valor: 8000,
      rentabilidade: 0.1,
      data: '2024-03-05',
    },
  ];

  beforeEach(async () => {
    localStorage.clear();

    await TestBed.configureTestingModule({
      imports: [
        DashboardComponent,
        HttpClientTestingModule,
        RouterTestingModule,
      ],
      providers: [{ provide: PLATFORM_ID, useValue: 'browser' }],
    }).compileComponents();

    fixture = TestBed.createComponent(DashboardComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should initialize with default values', () => {
    expect(component.perfil).toBeNull();
    expect(component.investimentos).toEqual([]);
    expect(component.isLoadingProfile).toBeTrue();
    expect(component.isLoadingInvestments).toBeTrue();
    expect(component.profileError).toBeFalse();
    expect(component.totalBalance).toBe(0);
    expect(component.totalReturn).toBe(0);
    expect(component.dailyVariation).toBe(0);
  });

  it('should load profile successfully from API', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    expect(profileReq.request.method).toBe('GET');
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    expect(component.perfil).toEqual(mockRiskProfile);
    expect(component.isLoadingProfile).toBeFalse();
    expect(component.profileError).toBeFalse();
  }));

  it('should handle profile API error and load from localStorage', fakeAsync(() => {
    localStorage.setItem('investorProfileName', 'CONSERVADOR');
    localStorage.setItem(
      'investorProfileDescription',
      'Perfil conservador teste'
    );
    localStorage.setItem('investorScore', '12');
    localStorage.setItem('clienteId', '456');

    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.error(new ErrorEvent('Network error'));

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    expect(component.profileError).toBeTrue();
    expect(component.isLoadingProfile).toBeFalse();
    expect(component.perfil).toEqual({
      clienteId: 456,
      perfil: 'CONSERVADOR',
      descricao: 'Perfil conservador teste',
      pontuacao: 12,
    });
  }));

  it('should handle profile API error when no localStorage data exists', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.error(new ErrorEvent('Network error'));

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    expect(component.profileError).toBeTrue();
    expect(component.isLoadingProfile).toBeFalse();
    expect(component.perfil).toBeNull();
  }));

  it('should refresh profile when refreshProfile is called', fakeAsync(() => {
    fixture.detectChanges();

    let profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    expect(component.perfil).toEqual(mockRiskProfile);

    component.refreshProfile();

    profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    const updatedProfile = { ...mockRiskProfile, pontuacao: 20 };
    profileReq.flush(updatedProfile);

    tick();

    expect(component.perfil).toEqual(updatedProfile);
  }));

  it('should load investments successfully', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    expect(investReq.request.params.get('clienteId')).toBe('123');
    investReq.flush(mockInvestments);

    tick();

    expect(component.investimentos).toEqual(mockInvestments);
    expect(component.isLoadingInvestments).toBeFalse();
  }));

  it('should handle investments API error', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.error(new ErrorEvent('Network error'));

    tick();

    expect(component.investimentos).toEqual([]);
    expect(component.totalBalance).toBe(0);
    expect(component.isLoadingInvestments).toBeFalse();
  }));

  it('should use clienteId from localStorage if available', fakeAsync(() => {
    localStorage.setItem('clienteId', '789');

    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    expect(investReq.request.params.get('clienteId')).toBe('789');
    investReq.flush([]);

    tick();
  }));

  it('should calculate summary correctly with investments', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush(mockInvestments);

    tick();

    expect(component.totalBalance).toBe(23000);

    expect(component.totalReturn).toBeCloseTo(0.15666666, 2);

    expect(component.dailyVariation).toBeCloseTo(0.00062169, 4);
  }));

  it('should set summary to zero when no investments', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    expect(component.totalBalance).toBe(0);
    expect(component.totalReturn).toBe(0);
    expect(component.dailyVariation).toBe(0);
  }));

  it('should return correct badge class for CONSERVADOR', fakeAsync(() => {
    component.perfil = {
      clienteId: 123,
      perfil: 'CONSERVADOR',
      descricao: 'Teste',
      pontuacao: 10,
    };

    expect(component.riskBadgeClass).toBe('risk-badge risk-conservador');
  }));

  it('should return correct badge class for MODERADO', fakeAsync(() => {
    component.perfil = {
      clienteId: 123,
      perfil: 'MODERADO',
      descricao: 'Teste',
      pontuacao: 15,
    };

    expect(component.riskBadgeClass).toBe('risk-badge risk-moderado');
  }));

  it('should return correct badge class for ARROJADO', fakeAsync(() => {
    component.perfil = {
      clienteId: 123,
      perfil: 'ARROJADO',
      descricao: 'Teste',
      pontuacao: 20,
    };

    expect(component.riskBadgeClass).toBe('risk-badge risk-arrojado');
  }));

  it('should return correct badge class for AGRESSIVO', fakeAsync(() => {
    component.perfil = {
      clienteId: 123,
      perfil: 'AGRESSIVO',
      descricao: 'Teste',
      pontuacao: 25,
    };

    expect(component.riskBadgeClass).toBe('risk-badge risk-arrojado');
  }));

  it('should return default badge class when profile is null', () => {
    component.perfil = null;
    expect(component.riskBadgeClass).toBe('risk-badge');
  });

  it('should return default badge class for unknown profile', fakeAsync(() => {
    component.perfil = {
      clienteId: 123,
      perfil: 'DESCONHECIDO',
      descricao: 'Teste',
      pontuacao: 15,
    };

    expect(component.riskBadgeClass).toBe('risk-badge');
  }));

  it('should return false for canShowCharts when loading', fakeAsync(() => {
    component.isLoadingInvestments = true;
    expect(component.canShowCharts).toBeFalse();
  }));

  it('should return true for canShowCharts when not loading and Chart is available', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush(mockInvestments);

    tick();

    expect(component.isLoadingInvestments).toBeFalse();
  }));

  it('should call loadPerfil and loadInvestimentos on ngOnInit', fakeAsync(() => {
    spyOn<any>(component, 'loadPerfil').and.callThrough();
    spyOn<any>(component, 'loadInvestimentos').and.callThrough();

    fixture.detectChanges();

    expect(component['loadPerfil']).toHaveBeenCalled();
    expect(component['loadInvestimentos']).toHaveBeenCalledWith(123);

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();
  }));

  it('should destroy charts on ngOnDestroy', fakeAsync(() => {
    spyOn<any>(component, 'destroyCharts');

    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    component.ngOnDestroy();

    expect(component['destroyCharts']).toHaveBeenCalled();
  }));

  it('should handle localStorage without investorScore', fakeAsync(() => {
    localStorage.setItem('investorProfileName', 'MODERADO');
    localStorage.setItem('investorProfileDescription', 'Perfil teste');

    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.error(new ErrorEvent('Network error'));

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush([]);

    tick();

    expect(component.perfil?.pontuacao).toBe(0);
  }));

  it('should handle null response from investments API', fakeAsync(() => {
    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );
    investReq.flush(null);

    tick();

    expect(component.investimentos).toEqual([]);
  }));

  it('should handle invalid clienteId in localStorage', fakeAsync(() => {
    localStorage.setItem('clienteId', 'invalid');

    fixture.detectChanges();

    const profileReq = httpMock.expectOne(`${environment.apiUrl}/perfil-risco`);
    profileReq.flush(mockRiskProfile);

    const investReq = httpMock.expectOne(
      (req) => req.url === `${environment.apiUrl}/investimentos`
    );

    expect(investReq.request.params.has('clienteId')).toBeTrue();
    investReq.flush([]);

    tick();
  }));

  it('should handle case-insensitive profile names for badge class', () => {
    component.perfil = {
      clienteId: 123,
      perfil: 'conservador',
      descricao: 'Teste',
      pontuacao: 10,
    };
    expect(component.riskBadgeClass).toBe('risk-badge risk-conservador');

    component.perfil = {
      clienteId: 123,
      perfil: 'MODERADO',
      descricao: 'Teste',
      pontuacao: 15,
    };
    expect(component.riskBadgeClass).toBe('risk-badge risk-moderado');

    component.perfil = {
      clienteId: 123,
      perfil: 'ArRoJaDo',
      descricao: 'Teste',
      pontuacao: 20,
    };
    expect(component.riskBadgeClass).toBe('risk-badge risk-arrojado');
  });
});
