# Portfolio Web

Site público do portfólio, em **React + TypeScript** com **Vite**. Mostra o conteúdo cadastrado na [Portfolio API](../portfolio-api/README.md): Sobre, Competências, Projetos e Contato, numa página única.

> 🚧 **Status:** camada de dados pronta (snapshot + API, testada). O visual está sendo desenhado no Figma; por enquanto há só uma página provisória que mostra de onde vieram os dados.

## Como rodar

Pré-requisito: Node.js 22+.

```powershell
npm install
npm run dev
```

O site abre em http://localhost:5173 e busca a API em `http://localhost:8080` (rode a API local com o Docker Compose, ver o README dela). Para apontar para outra API, use a variável `VITE_API_URL`:

```powershell
$env:VITE_API_URL = "https://<sua-api>.onrender.com"; npm run dev
```

> A API só responde a origens liberadas no `CORS_ORIGINS` dela. Em produção, libere o domínio do site; para testar local contra a API no ar, libere `http://localhost:5173`.

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento com recarga automática |
| `npm test` | Roda os testes uma vez (Vitest) |
| `npm run test:watch` | Testes em modo observação |
| `npm run lint` | Verifica o código (oxlint) |
| `npm run build` | Checa os tipos e gera o site estático em `dist/` |
| `npm run preview` | Serve o `dist/` para conferir o build |

## Como o conteúdo chega à tela

A API roda no plano free do Render, que **dorme** sem uso e leva 1–2 min para acordar. Para o visitante não esperar, o site usa **stale-while-revalidate**:

1. `src/data/conteudo.json` (o **snapshot**) é embutido no build e aparece **na hora**.
2. Em paralelo, o site chama os cinco `GET` públicos da API.
3. Quando a API responde, a tela troca para os dados atuais. Se ela falhar, o snapshot continua.

O snapshot é regerado por um workflow do GitHub Actions (planejado) que chama a API, grava o `conteudo.json` e republica o site.

## Arquitetura

```
src/
├── data/
│   ├── tipos.ts            # Tipos das respostas da API (Projeto, Tag, Competencia...)
│   ├── api.ts              # Cliente HTTP dos GET públicos (fetch + timeout)
│   ├── conteudo.json       # Snapshot embutido no build
│   ├── useConteudo.ts      # Hook: snapshot primeiro, depois a API (TanStack Query)
│   └── queryClient.ts      # Configuração do TanStack Query
├── App.tsx                 # Página (provisória)
└── main.tsx                # Ponto de entrada
```

## Decisões

| Decisão | Por quê |
|---|---|
| **React + Vite** (e não Flutter Web) | Gera HTML de verdade: o Google e a prévia de link do LinkedIn leem o conteúdo, Ctrl+F e leitor de tela funcionam, e o bundle é pequeno (~80 KB gzip contra 2–3 MB do motor do Flutter). Trocado em 18/12/2026. |
| **Vite** (e não Expo) | O site é só web; o Expo (React Native Web) compensa quando também há app nativo. |
| **TanStack Query** | Faz stale-while-revalidate de fábrica: o snapshot entra como `initialData` e a busca da API, o estado de erro e a nova tentativa vêm prontos. |
| **`fetch` nativo** (sem axios) | Bastam cinco `GET`; `AbortSignal.timeout` cobre o tempo de a API acordar. |
| **Uniões de strings** em vez de `enum` | O JSON da API entra sem conversão (`'PROFISSIONAL'`, `'SOFT_SKILL'`) e é o estilo pedido pelo `erasableSyntaxOnly` do TypeScript. |
| **Snapshot importado no bundle** | Zero requisições extras no primeiro carregamento; o workflow regrava o arquivo e faz o build. |
| **Vitest + Testing Library** | Mesma configuração do Vite, sem ferramenta à parte. O `fetch` é injetado no cliente, então os testes não precisam de servidor. |

## Roadmap

- [x] Camada de dados (snapshot + API) com testes
- [ ] Layout do Figma: página corrida, barra de progresso, menu, fundo que muda por seção, partículas subindo
- [ ] Fontes Jersey 10 (títulos) e Inter (texto), servidas junto do site
- [ ] Tela de detalhes do projeto
- [ ] Workflow que regera o snapshot e publica o site (GitHub Pages ou Cloudflare Pages)
