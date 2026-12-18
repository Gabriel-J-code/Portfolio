# Portfólio — Gabriel de Jesus

[![API - testes](https://github.com/Gabriel-J-code/Portifolio/actions/workflows/api-ci.yml/badge.svg)](https://github.com/Gabriel-J-code/Portifolio/actions/workflows/api-ci.yml)

Site de portfólio pessoal full-stack, com a minha trajetória profissional e acadêmica: estágios de P&D na UFPB, projetos da faculdade e o TCC.

O projeto também é um laboratório: o back-end segue práticas usadas no mercado (API REST em camadas, autenticação em duas etapas, testes de integração contra um banco real, configuração por ambiente) em vez de um site estático.

> **Status:** em desenvolvimento.
> - ✅ **API (back-end):** todo o conteúdo do site e o login do painel estão prontos e testados.
> - 🚧 **Site (front-end React):** camada de dados pronta (snapshot + API, TanStack Query); visual em construção.

## Arquitetura

```mermaid
flowchart LR
    V["Visitante<br/>(navegador)"] -->|"GET (público)"| F["Site<br/>React (Vite)"]
    A["Administrador"] -->|"login + 2FA"| P["Painel admin<br/>(planejado)"]
    F -->|"HTTP/JSON"| API["portfolio-api<br/>Spring Boot"]
    P -->|"HTTP/JSON + JWT"| API
    API --> DB[("PostgreSQL")]
    API -->|"código de acesso"| M["E-mail<br/>(Resend; Mailpit em dev)"]
```

- O **site público** só **lê** os dados da API: projetos, competências, contatos e textos de apresentação.
- O conteúdo é cadastrado por um **painel administrativo** privado. O login tem duas etapas: senha + código enviado por e-mail, que devolve um token JWT.
- As imagens ficam hospedadas fora da API; o banco guarda só as URLs.

### Modelo de dados

![Modelo relacional do banco](doc/modelo-relacional.png)

Diagrama gerado pelo DBeaver a partir do banco real. `projeto_tag` liga projetos e tags (N:N); `dados_gerais` tem uma única linha (`id = 1`); `acessos` guarda a conta do painel.

## Estrutura do repositório

| Pasta | Conteúdo | Documentação |
|---|---|---|
| [`portfolio-api/`](portfolio-api/) | API REST em Java 17 + Spring Boot 4 | [README da API](portfolio-api/README.md): como rodar, testar, endpoints e decisões de projeto |
| [`portfolio-web/`](portfolio-web/) | Site em React + TypeScript, com Vite: camada de dados pronta, visual em construção | [README](portfolio-web/README.md) |
| [`doc/`](doc/) | Diagramas | [Modelo relacional](doc/modelo-relacional.png) |
| [`.github/workflows/`](.github/workflows/) | CI no GitHub Actions (testes da API a cada push/PR) | [Integração contínua](portfolio-api/README.md#integração-contínua-github-actions) |

## Tecnologias

| Parte | Tecnologias |
|---|---|
| Back-end | Java 17, Spring Boot 4 (Web MVC, Data JPA, Security, Validation), OAuth2 Resource Server (JWT), Spring Mail |
| Banco de dados | PostgreSQL 18 (Docker em dev; Neon em produção) |
| Qualidade | JUnit 5, MockMvc, Testcontainers (testes de integração contra um PostgreSQL real) |
| Documentação da API | OpenAPI 3 / Swagger UI |
| Front-end | React + TypeScript (Vite), TanStack Query |
| Ambiente local | Docker Compose (PostgreSQL + Mailpit para capturar os e-mails) |

## Como rodar

Hoje, a parte executável é a API. O passo a passo completo está no [README da API](portfolio-api/README.md#como-rodar). Em resumo:

```bash
cd portfolio-api
cp .env.example .env      # defina as senhas
docker compose up -d      # PostgreSQL + Mailpit
./mvnw spring-boot:run    # API em http://localhost:8080 (Swagger em /swagger-ui.html)
```

Pré-requisitos: JDK 17+ e Docker Desktop.

## Roadmap

- [x] API: projetos, tags, competências, contatos e dados gerais (CRUD completo, com validação e testes)
- [x] API: login em duas etapas (senha + código por e-mail → JWT) e CORS
- [ ] Layout do site no Figma
- [ ] Site em React: página única com as seções Sobre, Competências, Projetos e Contato
- [ ] Snapshot estático do conteúdo publicado com o site: aparece na hora enquanto a API (que dorme no plano gratuito) acorda, e é regerado pelo GitHub Actions
- [ ] Painel administrativo para cadastrar o conteúdo
- [x] API pronta para produção: migrações com Flyway, perfil de produção e imagem Docker
- [x] CI: testes da API no GitHub Actions a cada push e pull request
- [ ] Cache com Redis nas consultas públicas
- [x] Deploy da API no Render (banco no Neon, e-mail pelo Resend)
- [ ] Deploy do site no GitHub Pages ou Cloudflare Pages

## Uso de IA

Desenvolvido com o [Claude Code](https://claude.com/claude-code) como par de programação e tutor no aprendizado de Spring Boot. As decisões de arquitetura e produto, a revisão e os testes são meus.

## Autor

**Gabriel de Jesus**, [GitHub](https://github.com/Gabriel-J-code).
