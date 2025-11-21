import { ComponentFixture, TestBed } from '@angular/core/testing';
import { SimulatorComponent } from './simulator.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { LOCALE_ID } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localePt from '@angular/common/locales/pt';

registerLocaleData(localePt);

describe('SimulatorComponent', () => {
  let component: SimulatorComponent;
  let fixture: ComponentFixture<SimulatorComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        SimulatorComponent,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes([]),
      ],
      providers: [{ provide: LOCALE_ID, useValue: 'pt-BR' }],
    }).compileComponents();

    localStorage.removeItem('selectedProduct');

    fixture = TestBed.createComponent(SimulatorComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve exibir erro se não houver produto selecionado', () => {
    component.produtoSelecionado = null;

    component.simularInvestimento();

    expect(component.erro).toBe('Nenhum produto selecionado');
    expect(component.simulacaoResult).toBeNull();
  });

  it('deve validar valor abaixo do investimento mínimo', () => {
    component.produtoSelecionado = {
      id: 1,
      nome: 'CDB Teste',
      tipo: 'cdb',
      risco: 'baixo',
      rentabilidade: 0.12,
      investimentoMinimo: 1000,
      descricao: 'CDB para testes',
    };

    component.valorInvestimento = 500;

    component.simularInvestimento();

    expect(component.erro).toContain('Valor mínimo de investimento:');
    expect(component.simulacaoResult).toBeNull();
  });

  it('deve validar prazo em meses menor ou igual a zero', () => {
    component.produtoSelecionado = {
      id: 1,
      nome: 'CDB Teste',
      tipo: 'cdb',
      risco: 'baixo',
      rentabilidade: 0.12,
      investimentoMinimo: 1000,
      descricao: 'CDB para testes',
    };

    component.valorInvestimento = 1000;
    component.prazoMeses = 0;

    component.simularInvestimento();

    expect(component.erro).toBe('Informe um prazo em meses maior que zero.');
    expect(component.simulacaoResult).toBeNull();
  });

  it('deve realizar simulação com dados válidos', () => {
    component.produtoSelecionado = {
      id: 1,
      nome: 'CDB Teste',
      tipo: 'cdb',
      risco: 'baixo',
      rentabilidade: 0.12,
      investimentoMinimo: 1000,
      descricao: 'CDB para testes',
    };

    component.valorInvestimento = 1000;
    component.prazoMeses = 12;

    component.simularInvestimento();

    expect(component.erro).toBe('');
    expect(component.carregando).toBeFalse();
    expect(component.simulacaoResult).not.toBeNull();

    const result = component.simulacaoResult!;
    expect(result.valorFinal).toBeGreaterThan(component.valorInvestimento);
    expect(result.rentabilidade).toBeGreaterThan(0);
    expect(result.detalhes).toContain('Simulação de');
  });

  it('deve navegar para /products ao voltarParaProdutos', () => {
    const routerSpy = spyOn(router, 'navigate');

    component.voltarParaProdutos();

    expect(routerSpy).toHaveBeenCalledWith(['/products']);
  });

  it('deve limpar simulação ao chamar novaSimulacao', () => {
    component.simulacaoResult = {
      valorFinal: 2000,
      rentabilidade: 1,
      detalhes: 'Teste',
      evolucaoMensal: [{ mes: 1, valor: 1100 }],
    };
    component.erro = 'Algum erro';

    const destroySpy = jasmine.createSpy('destroy');
    component.evolutionChart = { destroy: destroySpy } as any;

    component.novaSimulacao();

    expect(component.simulacaoResult).toBeNull();
    expect(component.erro).toBe('');
    expect(destroySpy).toHaveBeenCalled();
  });

  it('getters devem retornar valores corretos quando não há simulação', () => {
    component.simulacaoResult = null;
    component.valorInvestimento = 1000;

    expect(component.rentabilidadeLiquida).toBe(0);
    expect(component.valorAportado).toBe(1000);
    expect(component.valorGanho).toBe(0);
  });

  it('getters devem retornar valores corretos quando há simulação', () => {
    component.valorInvestimento = 1000;
    component.simulacaoResult = {
      valorFinal: 1500,
      rentabilidade: 0.5,
      detalhes: 'Teste',
      evolucaoMensal: [],
    };

    expect(component.rentabilidadeLiquida).toBe(0.5);
    expect(component.valorAportado).toBe(1000);
    expect(component.valorGanho).toBe(500);
  });
});
