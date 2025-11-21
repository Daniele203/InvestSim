import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { MatCardModule } from '@angular/material/card';
import { MatRadioModule } from '@angular/material/radio';
import { MatButtonModule } from '@angular/material/button';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBarModule, MatSnackBar } from '@angular/material/snack-bar';
import { environment } from '../../../environments/environment';

interface InvestorProfile {
  min: number;
  max: number;
  name: string;
  class: string;
  description: string;
}

interface QuizAnswers {
  q1: number | null;
  q2: number | null;
  q3: number | null;
  q4: number | null;
  q5: number | null;
  q6: number | null;
  q7: number | null;
  q8: number | null;
  q9: number | null;
}

interface RiskProfilePayload {
  clienteId: number;
  perfil: string;
  descricao: string;
  pontuacao: number;
}

@Component({
  selector: 'app-risk-profile',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatRadioModule,
    MatButtonModule,
    MatProgressSpinnerModule,
    MatSnackBarModule,
  ],
  templateUrl: './risk-profile.component.html',
  styleUrls: ['./risk-profile.component.css'],
})
export class RiskProfileComponent implements OnInit {
  quizAnswers: QuizAnswers = {
    q1: null,
    q2: null,
    q3: null,
    q4: null,
    q5: null,
    q6: null,
    q7: null,
    q8: null,
    q9: null,
  };

  missingAnswers: { [key: string]: boolean } = {};
  showResults = false;
  totalScore = 0;
  userProfile: InvestorProfile | null = null;
  isLoading = false;
  hasExistingProfile = false;

  private apiUrl = environment.apiUrl;
  private clienteId = 123;

  profileData: { [key: string]: InvestorProfile } = {
    conservador: {
      min: 9,
      max: 13,
      name: 'CONSERVADOR',
      class: 'conservador',
      description:
        'Investidores que priorizam a preservação de seus recursos, evitando correr riscos que possam comprometer seu patrimônio. O investidor com perfil conservador poderá investir em produtos com risco conservador.',
    },
    moderado: {
      min: 14,
      max: 18,
      name: 'MODERADO',
      class: 'moderado',
      description:
        'Investidores que aceitam correr pouco risco em busca de melhor rentabilidade. O investidor com perfil moderado poderá investir em produtos de riscos moderado e conservador.',
    },
    arrojado: {
      min: 19,
      max: 23,
      name: 'ARROJADO',
      class: 'arrojado',
      description:
        'Investidores que possuem conhecimento do mercado e aceitam exposição a riscos em busca de ganhos adicionais em médio e longo prazos. Este tipo de investidor direciona seus recursos para investimentos de maior volatilidade.',
    },
    agressivo: {
      min: 24,
      max: 27,
      name: 'AGRESSIVO',
      class: 'agressivo',
      description:
        'Investidores inclinados a correr riscos visando máxima rentabilidade possível para seus investimentos. Esses investidores não se preocupam com flutuações momentâneas do mercado, pois visualizam compensações em longo prazo.',
    },
  };

  constructor(
    private router: Router,
    private snackBar: MatSnackBar,
    private http: HttpClient
  ) {}

  ngOnInit(): void {
    if (this.isBrowser()) {
      const storedId = localStorage.getItem('clienteId');
      this.clienteId = storedId ? Number(storedId) : 123;
    }

    this.checkExistingProfile();
  }

  private isBrowser(): boolean {
    return typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  private checkExistingProfile(): void {
    this.http.get<any>(`${this.apiUrl}/perfil-risco`).subscribe({
      next: (perfil) => {
        if (perfil && perfil.perfil) {
          this.hasExistingProfile = true;
          console.log('Perfil existente encontrado:', perfil);
        }
      },
      error: (err) => {
        console.log('Nenhum perfil existente na API');
        this.hasExistingProfile = false;
      },
    });
  }

  calculateScore(): void {
    this.missingAnswers = {};
    let score = 0;
    let allAnswered = true;

    const questions: (keyof QuizAnswers)[] = [
      'q1',
      'q2',
      'q3',
      'q4',
      'q5',
      'q6',
      'q7',
      'q8',
      'q9',
    ];

    for (const question of questions) {
      const answer = this.quizAnswers[question];
      if (answer === null || answer === undefined) {
        allAnswered = false;
        this.missingAnswers[question] = true;
      } else {
        score += answer;
        this.missingAnswers[question] = false;
      }
    }

    if (!allAnswered) {
      this.snackBar.open(
        'Por favor, responda a todas as 9 perguntas!',
        'Fechar',
        {
          duration: 5000,
          panelClass: ['error-snackbar'],
        }
      );
      return;
    }

    this.isLoading = true;

    setTimeout(() => {
      this.displayResult(score);
      this.isLoading = false;
    }, 1000);
  }

  displayResult(score: number): void {
    this.totalScore = score;

    if (score >= this.profileData['agressivo'].min) {
      this.userProfile = this.profileData['agressivo'];
    } else if (score >= this.profileData['arrojado'].min) {
      this.userProfile = this.profileData['arrojado'];
    } else if (score >= this.profileData['moderado'].min) {
      this.userProfile = this.profileData['moderado'];
    } else {
      this.userProfile = this.profileData['conservador'];
    }

    this.showResults = true;

    setTimeout(() => {
      const resultArea = document.getElementById('result-area');
      if (resultArea) {
        resultArea.scrollIntoView({ behavior: 'smooth' });
      }
    }, 100);
  }

  saveProfileAndRedirect(): void {
    if (!this.userProfile) {
      this.snackBar.open(
        'Por favor, complete o questionário antes de salvar.',
        'Fechar'
      );
      return;
    }

    this.isLoading = true;

    const payload: RiskProfilePayload = {
      clienteId: this.clienteId,
      perfil: this.userProfile.name,
      descricao: this.userProfile.description,
      pontuacao: this.totalScore,
    };

    this.http.post(`${this.apiUrl}/perfil-risco`, payload).subscribe({
      next: (response) => {
        console.log('Perfil salvo na API:', response);

        if (this.isBrowser() && this.userProfile) {
          localStorage.setItem('investorProfileName', this.userProfile.name);
          localStorage.setItem(
            'investorProfileDescription',
            this.userProfile.description
          );
          localStorage.setItem('investorProfileClass', this.userProfile.class);
          localStorage.setItem('investorScore', this.totalScore.toString());
        }

        this.snackBar.open(
          `Perfil ${this.userProfile!.name} salvo com sucesso!`,
          'Fechar',
          {
            duration: 3000,
            panelClass: ['success-snackbar'],
          }
        );

        this.isLoading = false;

        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 1000);
      },
      error: (err) => {
        console.error('Erro ao salvar perfil na API:', err);

        if (this.isBrowser() && this.userProfile) {
          localStorage.setItem('investorProfileName', this.userProfile.name);
          localStorage.setItem(
            'investorProfileDescription',
            this.userProfile.description
          );
          localStorage.setItem('investorProfileClass', this.userProfile.class);
          localStorage.setItem('investorScore', this.totalScore.toString());

          this.snackBar.open(
            'Perfil salvo localmente. Erro ao sincronizar com servidor.',
            'Fechar',
            {
              duration: 4000,
              panelClass: ['error-snackbar'],
            }
          );
        }

        this.isLoading = false;

        setTimeout(() => {
          this.router.navigate(['/dashboard']);
        }, 2000);
      },
    });
  }

  cancelAndGoBack(): void {
    this.router.navigate(['/dashboard']);
  }
}
