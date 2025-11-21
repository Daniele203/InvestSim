import {
  Component,
  OnInit,
  OnDestroy,
  ViewChild,
  ElementRef,
  PLATFORM_ID,
  Inject,
} from '@angular/core';
import {
  CommonModule,
  isPlatformBrowser,
  CurrencyPipe,
  PercentPipe,
} from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

let Chart: any;
if (typeof window !== 'undefined') {
  import('chart.js/auto').then((module) => {
    Chart = module.Chart;
  });
}

interface Produto {
  id: number;
  nome: string;
  tipo: string;
  risco: string;
  rentabilidade: number;
  investimentoMinimo: number;
  descricao: string;
}

interface SimulacaoRequest {
  valor: number;
  prazoMeses: number;
  tipo: string;
}

interface SimulacaoResponse {
  valorFinal: number;
  rentabilidade: number;
  detalhes: string;
  evolucaoMensal?: { mes: number; valor: number }[];
}

interface SimularInvestimentoJson {
  taxas: { [tipo: string]: number };
}

@Component({
  selector: 'app-simulator',
  standalone: true,
  imports: [CommonModule, FormsModule, CurrencyPipe, PercentPipe],
  templateUrl: './simulator.component.html',
  styleUrls: ['./simulator.component.css'],
})
export class SimulatorComponent implements OnInit, OnDestroy {
  @ViewChild('evolutionChartCanvas')
  evolutionChartCanvas!: ElementRef<HTMLCanvasElement>;

  produtoSelecionado: Produto | null = null;
  valorInvestimento: number = 1000;
  prazoMeses: number = 12;

  simulacaoResult: SimulacaoResponse | null = null;
  carregando: boolean = false;
  erro: string = '';

  evolutionChart: any;

  private taxas: { [tipo: string]: number } = {};

  get canShowChart(): boolean {
    return this.isBrowser;
  }

  private apiUrl = environment.apiUrl;
  private isBrowser: boolean;
  private currencyPipe: CurrencyPipe;

  constructor(
    private http: HttpClient,
    private router: Router,
    @Inject(PLATFORM_ID) platformId: any
  ) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.currencyPipe = new CurrencyPipe('pt-BR');
  }

  ngOnInit(): void {
    this.carregarProdutoSelecionado();
    this.carregarTaxas();
  }

  ngOnDestroy(): void {
    this.destroyChart();
  }

  private carregarTaxas(): void {
    this.http
      .get<SimularInvestimentoJson[]>(`${this.apiUrl}/simular-investimento`)
      .subscribe({
        next: (data) => {
          if (data && data.length > 0 && data[0].taxas) {
            this.taxas = data[0].taxas;
          } else {
            console.warn('Nenhuma taxa encontrada em /simular-investimento');
          }
        },
        error: (err) => {
          console.error('Erro ao carregar taxas de simulação', err);
        },
      });
  }

  carregarProdutoSelecionado(): void {
    if (this.isBrowser) {
      const produtoSalvo = localStorage.getItem('selectedProduct');
      if (produtoSalvo) {
        this.produtoSelecionado = JSON.parse(produtoSalvo);
        this.valorInvestimento =
          this.produtoSelecionado?.investimentoMinimo || 1000;
      }
    }
  }

  simularInvestimento(): void {
    if (!this.produtoSelecionado) {
      this.erro = 'Nenhum produto selecionado';
      return;
    }

    const valorMinimoFormatado = this.currencyPipe.transform(
      this.produtoSelecionado.investimentoMinimo,
      'BRL'
    );

    if (
      this.valorInvestimento < (this.produtoSelecionado.investimentoMinimo || 0)
    ) {
      this.erro = `Valor mínimo de investimento: ${valorMinimoFormatado}`;
      return;
    }

    if (!this.prazoMeses || this.prazoMeses <= 0) {
      this.erro = 'Informe um prazo em meses maior que zero.';
      return;
    }

    this.carregando = true;
    this.erro = '';
    this.simulacaoResult = null;

    const request: SimulacaoRequest = {
      valor: this.valorInvestimento,
      prazoMeses: this.prazoMeses,
      tipo: this.produtoSelecionado.tipo,
    };

    try {
      const result = this.calcularSimulacao(request);
      this.simulacaoResult = result;
      this.carregando = false;

      if (this.isBrowser) {
        setTimeout(() => this.criarGraficoEvolucao(), 0);
      }
    } catch (err) {
      console.error('Erro na simulação (front-end)', err);
      this.erro = 'Erro ao simular investimento. Tente novamente.';
      this.carregando = false;
    }
  }

  private calcularSimulacao(req: SimulacaoRequest): SimulacaoResponse {
    const { valor, prazoMeses, tipo } = req;

    const taxaAnual = this.taxas[tipo] ?? 0.12;

    const taxaMensal = Math.pow(1 + taxaAnual, 1 / 12) - 1;

    const valorFinal = valor * Math.pow(1 + taxaMensal, prazoMeses);

    const rentabilidade = (valorFinal - valor) / valor;

    const evolucaoMensal: { mes: number; valor: number }[] = [];
    let valorAtual = valor;

    for (let mes = 1; mes <= prazoMeses; mes++) {
      valorAtual = valorAtual * (1 + taxaMensal);
      evolucaoMensal.push({
        mes,
        valor: Math.round(valorAtual * 100) / 100,
      });
    }

    const detalhes = `Simulação de ${tipo} com taxa anual de ${(
      taxaAnual * 100
    ).toFixed(2)}% ao ano, resultando em ${(rentabilidade * 100).toFixed(
      2
    )}% de rentabilidade total em ${prazoMeses} meses.`;

    return {
      valorFinal: Math.round(valorFinal * 100) / 100,
      rentabilidade,
      detalhes,
      evolucaoMensal,
    };
  }

  private criarGraficoEvolucao(): void {
    if (!this.isBrowser || !Chart || !this.simulacaoResult?.evolucaoMensal)
      return;

    const evolucao = this.simulacaoResult.evolucaoMensal;
    if (!evolucao.length) return;

    const ctx = this.evolutionChartCanvas?.nativeElement?.getContext('2d');
    if (!ctx) return;

    this.destroyChart();

    try {
      const labels = evolucao.map((item) => `Mês ${item.mes}`);
      const valores = evolucao.map((item) => item.valor);

      this.evolutionChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Evolução do Investimento',
              data: valores,
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderColor: '#3b82f6',
              pointBackgroundColor: '#3b82f6',
              pointBorderColor: '#ffffff',
              pointBorderWidth: 2,
              pointRadius: 4,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: true,
              position: 'top',
            },
            tooltip: {
              callbacks: {
                label: function (context: any) {
                  return `R$ ${context.raw.toLocaleString('pt-BR', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}`;
                },
              },
            },
          },
          scales: {
            y: {
              beginAtZero: false,
              ticks: {
                callback: function (value: string | number) {
                  if (typeof value === 'number') {
                    return `R$ ${value.toLocaleString('pt-BR')}`;
                  }
                  return value;
                },
              },
            },
          },
        },
      });
    } catch (error) {
      console.error('Erro ao criar gráfico:', error);
    }
  }

  private destroyChart(): void {
    if (this.evolutionChart) {
      this.evolutionChart.destroy();
      this.evolutionChart = undefined;
    }
  }

  voltarParaProdutos(): void {
    this.router.navigate(['/products']);
  }

  novaSimulacao(): void {
    this.simulacaoResult = null;
    this.erro = '';
    this.destroyChart();
  }

  get rentabilidadeLiquida(): number {
    if (!this.simulacaoResult) return 0;
    return this.simulacaoResult.rentabilidade;
  }

  get valorAportado(): number {
    return this.valorInvestimento;
  }

  get valorGanho(): number {
    if (!this.simulacaoResult) return 0;
    return this.simulacaoResult.valorFinal - this.valorInvestimento;
  }
}
