import type { Competencia, Contato, Conteudo, DadosGerais, Projeto, Tag } from './tipos'

/** A API respondeu com um status inesperado. */
export class ApiError extends Error {
  readonly url: string
  readonly status: number

  constructor(url: string, status: number) {
    super(`GET ${url} respondeu ${status}`)
    this.name = 'ApiError'
    this.url = url
    this.status = status
  }
}

export interface OpcoesApi {
  /** Endereço da API, com ou sem `/` no fim. */
  baseUrl: string
  /** Injetável para os testes; padrão: o `fetch` do navegador. */
  fetch?: typeof fetch
  /**
   * Generoso de propósito: no Render free a API dorme e leva 1–2 min para
   * acordar. Enquanto isso o site já mostra o snapshot.
   */
  timeoutMs?: number
}

export type PortfolioApi = ReturnType<typeof criarApi>

/** Chamadas aos endpoints públicos (GET) da Portfolio API. */
export function criarApi({ baseUrl, fetch: f, timeoutMs = 180_000 }: OpcoesApi) {
  // Embrulhado numa função: chamar o `fetch` "solto" de um objeto dá
  // "Illegal invocation" em alguns navegadores.
  const fazerFetch = f ?? ((...args: Parameters<typeof fetch>) => fetch(...args))

  async function get<T>(caminho: string, aceitar404 = false): Promise<T | null> {
    // Caminho absoluto: `new URL` ignora a barra final da base (sem `//api`).
    const url = new URL(caminho, baseUrl).toString()
    const resposta = await fazerFetch(url, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(timeoutMs),
    })
    if (aceitar404 && resposta.status === 404) return null
    if (!resposta.ok) throw new ApiError(url, resposta.status)
    // `json()` sempre decodifica como UTF-8 (o Spring não manda charset).
    return (await resposta.json()) as T
  }

  async function getLista<T>(caminho: string): Promise<T[]> {
    return (await get<T[]>(caminho)) ?? []
  }

  const api = {
    listarProjetos: () => getLista<Projeto>('/api/projetos'),
    listarTags: () => getLista<Tag>('/api/tags'),
    listarCompetencias: () => getLista<Competencia>('/api/competencias'),
    listarContatos: () => getLista<Contato>('/api/contatos'),
    /** `null` enquanto o admin não configurou (a API responde 404). */
    buscarDadosGerais: () => get<DadosGerais>('/api/dados-gerais', true),

    /** Todo o conteúdo do site, com as cinco chamadas em paralelo. */
    async buscarConteudo(): Promise<Conteudo> {
      const [dadosGerais, projetos, tags, competencias, contatos] = await Promise.all([
        api.buscarDadosGerais(),
        api.listarProjetos(),
        api.listarTags(),
        api.listarCompetencias(),
        api.listarContatos(),
      ])
      return { dadosGerais, projetos, tags, competencias, contatos }
    },
  }
  return api
}

/** Instância usada pelo site. `VITE_API_URL` é lido na hora do build. */
export const apiPadrao = criarApi({
  baseUrl: import.meta.env.VITE_API_URL ?? 'http://localhost:8080',
})
