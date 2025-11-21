import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment';

interface Produto {
  id: number;
  nome: string;
  tipo: string;
  risco: string;
  rentabilidade: number;
  investimentoMinimo: number;
  descricao: string;
}

@Component({
  selector: 'app-products',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.css'],
})
export class ProductsComponent implements OnInit {
  produtos: Produto[] = [];
  produtosFiltrados: Produto[] = [];

  selectedTypeFilter = 'todos';
  selectedRiskFilter = 'todos';

  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient, private router: Router) {}

  ngOnInit(): void {
    this.carregarProdutos();
  }

  carregarProdutos(): void {
    const perfil =
      typeof window !== 'undefined'
        ? localStorage.getItem('investorProfileName') ?? 'Moderado'
        : 'Moderado';

    this.http
      .get<Produto[]>(`${this.apiUrl}/produtos-recomendados`, {
        params: { perfil },
      })
      .subscribe({
        next: (produtos) => {
          this.produtos = produtos;
          this.produtosFiltrados = produtos;
        },
        error: (err) => console.error('Erro ao carregar produtos', err),
      });
  }

  goToDashboard(): void {
    this.router.navigate(['/dashboard']);
  }

  filterProducts(): void {
    this.produtosFiltrados = this.produtos.filter((p) => {
      const tipoMatch =
        this.selectedTypeFilter === 'todos' ||
        p.tipo.toLowerCase().includes(this.selectedTypeFilter);

      const riscoMatch =
        this.selectedRiskFilter === 'todos' ||
        p.risco.toLowerCase().includes(this.selectedRiskFilter);

      return tipoMatch && riscoMatch;
    });
  }

  goToSimulator(produto: Produto): void {
    localStorage.setItem('selectedProduct', JSON.stringify(produto));
    this.router.navigate(['/simulator']);
  }
}
