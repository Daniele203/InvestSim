import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  PLATFORM_ID,
  Inject,
} from '@angular/core';
import {
  CommonModule,
  CurrencyPipe,
  DatePipe,
  NgClass,
  NgForOf,
  NgIf,
  NgStyle,
  PercentPipe,
  isPlatformBrowser,
} from '@angular/common';
import { RouterLink } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

let Chart: any;

if (typeof window !== 'undefined') {
  import('chart.js/auto').then((module) => {
    Chart = module.Chart;
  });
}

interface RiskProfile {
  clienteId: number;
  perfil: string;
  descricao: string;
  pontuacao: number;
}

interface Investment {
  id: number;
  clienteId: number;
  tipo: string;
  valor: number;
  rentabilidade: number;
  data: string;
}

interface PortfolioLegendItem {
  label: string;
  value: number;
  color: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    NgIf,
    NgForOf,
    NgClass,
    NgStyle,
    CurrencyPipe,
    PercentPipe,
    DatePipe,
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css'],
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('evolutionChartCanvas')
  evolutionChartCanvas!: ElementRef<HTMLCanvasElement>;

  @ViewChild('portfolioChartCanvas')
  portfolioChartCanvas!: ElementRef<HTMLCanvasElement>;

  perfil: RiskProfile | null = null;
  investimentos: Investment[] = [];
  isLoadingProfile = true;
  isLoadingInvestments = true;
  profileError = false;

  totalBalance = 0;
  totalReturn = 0;
  dailyVariation = 0;

  evolutionChart: any;
  portfolioChart: any;

  portfolioLegend: PortfolioLegendItem[] = [];

  get canShowCharts(): boolean {
    return this.isBrowser && !this.isLoadingInvestments && Chart !== undefined;
  }

  private apiUrl = environment.apiUrl;
  private isBrowser: boolean;
  private clienteId: number = 123;
  private chartInitAttempts = 0;
  private maxChartAttempts = 10;

  constructor(private http: HttpClient, @Inject(PLATFORM_ID) platformId: any) {
    this.isBrowser = isPlatformBrowser(platformId);
  }

  ngOnInit(): void {
    if (this.isBrowser) {
      const storedId = localStorage.getItem('clienteId');
      this.clienteId = storedId ? Number(storedId) : 123;
    }

    this.loadPerfil();
    this.loadInvestimentos(this.clienteId);
  }

  ngAfterViewInit(): void {
    if (this.isBrowser) {
      this.waitForChartAndInit();
    }
  }

  ngOnDestroy(): void {
    this.destroyCharts();
  }

  private waitForChartAndInit(): void {
    if (Chart && this.investimentos.length > 0) {
      setTimeout(() => this.initCharts(), 100);
    } else if (this.chartInitAttempts < this.maxChartAttempts) {
      this.chartInitAttempts++;
      setTimeout(() => this.waitForChartAndInit(), 200);
    }
  }

  private loadPerfil(): void {
    this.isLoadingProfile = true;
    this.profileError = false;

    this.http.get<RiskProfile>(`${this.apiUrl}/perfil-risco`).subscribe({
      next: (perfil) => {
        this.perfil = perfil;
        this.isLoadingProfile = false;
        console.log('Perfil carregado da API:', perfil);
      },
      error: (err) => {
        console.error('Erro ao carregar perfil de risco', err);
        this.profileError = true;
        this.isLoadingProfile = false;

        if (this.isBrowser) {
          this.loadProfileFromLocalStorage();
        }
      },
    });
  }

  private loadProfileFromLocalStorage(): void {
    if (!this.isBrowser) return;

    const profileName = localStorage.getItem('investorProfileName');
    const profileDescription = localStorage.getItem(
      'investorProfileDescription'
    );
    const profileScore = localStorage.getItem('investorScore');

    if (profileName && profileDescription) {
      this.perfil = {
        clienteId: this.clienteId,
        perfil: profileName,
        descricao: profileDescription,
        pontuacao: profileScore ? parseInt(profileScore) : 0,
      };
      console.log('Perfil carregado do localStorage:', this.perfil);
    }
  }

  get riskBadgeClass(): string {
    if (!this.perfil) return 'risk-badge';

    const perfilLower = this.perfil.perfil.toLowerCase();
    if (perfilLower.includes('conservador'))
      return 'risk-badge risk-conservador';
    if (perfilLower.includes('moderado')) return 'risk-badge risk-moderado';
    if (perfilLower.includes('arrojado') || perfilLower.includes('agressivo')) {
      return 'risk-badge risk-arrojado';
    }
    return 'risk-badge';
  }

  private loadInvestimentos(clienteId: number): void {
    this.isLoadingInvestments = true;

    this.http
      .get<Investment[]>(`${this.apiUrl}/investimentos`, {
        params: { clienteId: clienteId.toString() },
      })
      .subscribe({
        next: (investimentos) => {
          this.investimentos = investimentos ?? [];
          this.calculateSummary();
          this.isLoadingInvestments = false;

          if (this.isBrowser && this.investimentos.length > 0) {
            this.waitForChartAndInit();
          }
        },
        error: (err) => {
          console.error('Erro ao carregar investimentos', err);
          this.investimentos = [];
          this.totalBalance = 0;
          this.isLoadingInvestments = false;

          if (this.isBrowser) {
            this.destroyCharts();
          }
        },
      });
  }

  private calculateSummary(): void {
    if (!this.investimentos.length) {
      this.totalBalance = 0;
      this.totalReturn = 0;
      this.dailyVariation = 0;
      return;
    }

    this.totalBalance = this.investimentos
      .map((i) => i.valor)
      .reduce((acc, v) => acc + v, 0);

    const avgRent =
      this.investimentos
        .map((i) => i.rentabilidade)
        .reduce((acc, r) => acc + r, 0) / this.investimentos.length;

    this.totalReturn = avgRent;
    this.dailyVariation = avgRent / 252;
  }

  private initCharts(): void {
    if (!this.isBrowser || !Chart) {
      console.warn('Browser ou Chart.js não disponível');
      return;
    }

    if (
      !this.evolutionChartCanvas?.nativeElement ||
      !this.portfolioChartCanvas?.nativeElement
    ) {
      console.warn('Canvas elements ainda não disponíveis');
      return;
    }

    if (!this.investimentos.length) {
      console.warn('Sem investimentos para criar gráficos');
      return;
    }

    this.destroyCharts();
    this.createEvolutionChart();
    this.createPortfolioChart();
  }

  private createEvolutionChart(): void {
    if (!this.isBrowser || !Chart || !this.investimentos.length) return;

    const sorted = [...this.investimentos].sort(
      (a, b) => new Date(a.data).getTime() - new Date(b.data).getTime()
    );

    const labels: string[] = [];
    const values: number[] = [];
    let cumulative = 0;

    sorted.forEach((inv) => {
      cumulative += inv.valor;
      labels.push(new Date(inv.data).toLocaleDateString('pt-BR'));
      values.push(cumulative);
    });

    const ctx = this.evolutionChartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    try {
      this.evolutionChart = new Chart(ctx, {
        type: 'line',
        data: {
          labels,
          datasets: [
            {
              label: 'Patrimônio (R$)',
              data: values,
              borderWidth: 3,
              fill: true,
              tension: 0.4,
              backgroundColor: 'rgba(59, 130, 246, 0.1)',
              borderColor: '#3b82f6',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            y: {
              beginAtZero: true,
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
      console.log('Gráfico de evolução criado com sucesso');
    } catch (error) {
      console.error('Erro ao criar gráfico de evolução:', error);
    }
  }

  private createPortfolioChart(): void {
    if (!this.isBrowser || !Chart || !this.investimentos.length) return;

    const byType = new Map<string, number>();
    this.investimentos.forEach((inv) => {
      const current = byType.get(inv.tipo) ?? 0;
      byType.set(inv.tipo, current + inv.valor);
    });

    const labels = Array.from(byType.keys());
    const values = Array.from(byType.values());

    const colors = [
      '#3b82f6',
      '#10b981',
      '#f59e0b',
      '#8b5cf6',
      '#ef4444',
      '#22c55e',
    ].slice(0, labels.length);

    const ctx = this.portfolioChartCanvas.nativeElement.getContext('2d');
    if (!ctx) return;

    try {
      this.portfolioChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [
            {
              data: values,
              backgroundColor: colors,
              borderWidth: 0,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: { display: false },
          },
          cutout: '65%',
        },
      });

      this.portfolioLegend = labels.map((label, index) => ({
        label,
        value: values[index],
        color: colors[index],
      }));

      console.log('Gráfico de portfolio criado com sucesso');
    } catch (error) {
      console.error('Erro ao criar gráfico de portfolio:', error);
    }
  }

  private destroyCharts(): void {
    if (this.evolutionChart) {
      try {
        this.evolutionChart.destroy();
      } catch (e) {
        console.warn('Erro ao destruir gráfico de evolução:', e);
      }
      this.evolutionChart = undefined;
    }
    if (this.portfolioChart) {
      try {
        this.portfolioChart.destroy();
      } catch (e) {
        console.warn('Erro ao destruir gráfico de portfolio:', e);
      }
      this.portfolioChart = undefined;
    }
  }

  refreshProfile(): void {
    this.loadPerfil();
  }
}
