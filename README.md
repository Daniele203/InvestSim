# AppSimulation

This project was generated using [Angular CLI](https://github.com/angular/angular-cli) version 19.2.19.

## Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Karma](https://karma-runner.github.io) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.

O InvestSim é uma aplicação Angular que apresenta um dashboard com informações da carteira de investimentos do cliente. Entre os principais recursos, destacam-se:

- Gráficos interativos com uso da biblioteca Chart.js
- Elementos de acessibilidade nos componentes, como role="alert", aria-live="assertive" e aria-hidden="true"
- Responsividade, adaptado para telas menores
- Questionário de perfil de investidor, implementado com Angular Material
- Integração com API via HttpClient
- Uso de RxJS no fluxo de autenticação, com tratamento reativo da resposta e armazenamento do token JWT
- Identidade visual com uso da logo da Caixa e cores conforme o manual da marca
- Testes Automatizados. Os testes foram implementados com:
- Jasmine como framework de assertions
- Karma como test runner
- Execução via comando:
  ng test
- A cobertura de testes foi obtida com:
  ng test --code-coverage
- Cobertura Atual
  Statements: 68.36%
  Branches: 60.31%
  Functions: 67.70%
  Lines: 69.05%
