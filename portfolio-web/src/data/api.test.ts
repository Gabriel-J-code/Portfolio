import { describe, expect, it, vi } from 'vitest'
import { ApiError, criarApi } from './api'

/** `fetch` falso: responde por caminho e guarda as URLs pedidas. */
function fetchFalso(respostas: Record<string, { status?: number; corpo?: unknown }>) {
  const pedidas: string[] = []
  const f = vi.fn(async (entrada: RequestInfo | URL) => {
    const url = entrada.toString()
    pedidas.push(url)
    const r = respostas[new URL(url).pathname] ?? { status: 404 }
    return new Response(r.corpo === undefined ? null : JSON.stringify(r.corpo), {
      status: r.status ?? 200,
      // Igual ao Spring: application/json sem charset.
      headers: { 'Content-Type': 'application/json' },
    })
  })
  return { f: f as unknown as typeof fetch, pedidas }
}

const vazios = {
  '/api/projetos': { corpo: [] },
  '/api/tags': { corpo: [] },
  '/api/competencias': { corpo: [] },
  '/api/contatos': { corpo: [] },
}

describe('criarApi', () => {
  it('lê acentos (UTF-8) mesmo sem charset no Content-Type', async () => {
    const { f } = fetchFalso({ '/api/tags': { corpo: [{ id: 1, nome: 'Ética', cor: '#112233' }] } })
    const api = criarApi({ baseUrl: 'http://api.teste', fetch: f })

    expect(await api.listarTags()).toEqual([{ id: 1, nome: 'Ética', cor: '#112233' }])
  })

  it('não gera "//api" quando a base termina com barra', async () => {
    const { f, pedidas } = fetchFalso({ '/api/tags': { corpo: [] } })
    await criarApi({ baseUrl: 'http://api.teste/', fetch: f }).listarTags()

    expect(pedidas).toEqual(['http://api.teste/api/tags'])
  })

  it('dados gerais: 404 vira null', async () => {
    const { f } = fetchFalso({})
    expect(await criarApi({ baseUrl: 'http://api.teste', fetch: f }).buscarDadosGerais()).toBeNull()
  })

  it('status inesperado vira ApiError', async () => {
    const { f } = fetchFalso({ '/api/projetos': { status: 503 } })
    const promessa = criarApi({ baseUrl: 'http://api.teste', fetch: f }).listarProjetos()

    await expect(promessa).rejects.toBeInstanceOf(ApiError)
    await expect(promessa).rejects.toMatchObject({ status: 503 })
  })

  it('buscarConteudo junta as cinco chamadas', async () => {
    const { f, pedidas } = fetchFalso({
      ...vazios,
      '/api/dados-gerais': { corpo: { texto: 'Olá', disponibilidade: null, fotoUrl: null } },
    })
    const conteudo = await criarApi({ baseUrl: 'http://api.teste', fetch: f }).buscarConteudo()

    expect(conteudo.dadosGerais?.texto).toBe('Olá')
    expect(conteudo.projetos).toEqual([])
    expect(pedidas).toHaveLength(5)
  })
})
