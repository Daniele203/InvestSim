import {
  ComponentFixture,
  TestBed,
  fakeAsync,
  tick,
} from '@angular/core/testing';
import { RiskProfileComponent } from './risk-profile.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';

describe('RiskProfileComponent', () => {
  let component: RiskProfileComponent;
  let fixture: ComponentFixture<RiskProfileComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        RiskProfileComponent,
        HttpClientTestingModule,
        RouterTestingModule.withRoutes([]),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(RiskProfileComponent);
    component = fixture.componentInstance;

    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('deve marcar perguntas faltando quando nem todas são respondidas', () => {
    component.quizAnswers = {
      q1: 1,
      q2: 1,
      q3: 1,
      q4: 1,
      q5: null,
      q6: 1,
      q7: 1,
      q8: 1,
      q9: 1,
    };

    component.calculateScore();

    expect(component.missingAnswers['q5']).toBeTrue();
    expect(component.isLoading).toBeFalse();
    expect(component.showResults).toBeFalse();
    expect(component.userProfile).toBeNull();
  });

  it('deve calcular score e definir perfil AGRESSIVO quando score alto', fakeAsync(() => {
    component.quizAnswers = {
      q1: 3,
      q2: 3,
      q3: 3,
      q4: 3,
      q5: 3,
      q6: 3,
      q7: 3,
      q8: 3,
      q9: 3,
    };

    component.calculateScore();
    tick(1000);

    expect(component.totalScore).toBe(27);
    expect(component.userProfile?.name).toBe('AGRESSIVO');
    expect(component.showResults).toBeTrue();
  }));

  it('deve classificar score como CONSERVADOR quando score mínimo', fakeAsync(() => {
    component.quizAnswers = {
      q1: 1,
      q2: 1,
      q3: 1,
      q4: 1,
      q5: 1,
      q6: 1,
      q7: 1,
      q8: 1,
      q9: 1,
    };

    component.calculateScore();
    tick(1000);

    expect(component.totalScore).toBe(9);
    expect(component.userProfile?.name).toBe('CONSERVADOR');
    expect(component.showResults).toBeTrue();
  }));
});
