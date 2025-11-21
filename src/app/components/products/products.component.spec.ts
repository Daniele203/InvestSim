import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ProductsComponent } from './products.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';

describe('ProductsComponent', () => {
  let component: ProductsComponent;
  let fixture: ComponentFixture<ProductsComponent>;
  let router: Router;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        ProductsComponent,
        HttpClientTestingModule,
        RouterTestingModule,
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductsComponent);
    component = fixture.componentInstance;
    router = TestBed.inject(Router);

    localStorage.removeItem('selectedProduct');

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve filtrar produtos por tipo e risco', () => {
    component.produtos = [
      {
        id: 1,
        nome: 'CDB Conservador',
        tipo: 'cdb',
        risco: 'baixo',
        rentabilidade: 0.11,
        investimentoMinimo: 1000,
        descricao: 'CDB baixo risco',
      },
      {
        id: 2,
        nome: 'Fundo Arrojado',
        tipo: 'fundo',
        risco: 'alto',
        rentabilidade: 0.18,
        investimentoMinimo: 5000,
        descricao: 'Fundo alto risco',
      },
      {
        id: 3,
        nome: 'ETF Moderado',
        tipo: 'etf',
        risco: 'medio',
        rentabilidade: 0.15,
        investimentoMinimo: 2000,
        descricao: 'ETF risco médio',
      },
    ];

    // Filtrar por tipo = 'fundo' e risco = 'alto'
    component.selectedTypeFilter = 'fundo';
    component.selectedRiskFilter = 'alto';

    component.filterProducts();

    expect(component.produtosFiltrados.length).toBe(1);
    expect(component.produtosFiltrados[0].nome).toBe('Fundo Arrojado');
  });

  it('deve navegar para /simulator e salvar o produto no localStorage', () => {
    const produto = {
      id: 99,
      nome: 'CDB Especial',
      tipo: 'cdb',
      risco: 'baixo',
      rentabilidade: 0.12,
      investimentoMinimo: 1500,
      descricao: 'CDB especial para testes',
    };

    const navigateSpy = spyOn(router, 'navigate');

    component.goToSimulator(produto);

    const stored = localStorage.getItem('selectedProduct');
    expect(stored).toBeTruthy();
    expect(JSON.parse(stored as string)).toEqual(produto);

    expect(navigateSpy).toHaveBeenCalledWith(['/simulator']);
  });
});
