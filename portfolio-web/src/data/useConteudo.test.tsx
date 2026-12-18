import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { renderHook, waitFor } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it } from 'vitest'
import type { PortfolioApi } from './api'
import type { Conteudo } from './tipos'
import { snapshot, useConteudo } from './useConteudo'

const daApi: Conteudo = {
  dadosGerais: null,
  projetos: [],
  tags: [{ id: 1, nome: 'Java', cor: '#ED8B00' }],
  competencias: [],
  contatos: [],
}

/** Só `buscarConteudo` é usado pelo hook. */
function apiFalsa(buscarConteudo: () => Promise<Conteudo>) {
  return { buscarConteudo } as PortfolioApi
}

function renderizar(api: PortfolioApi) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  )
  return renderHook(() => useConteudo(api), { wrapper })
}

describe('useConteudo', () => {
  it('mostra o snapshot na hora e troca pelos dados da API', async () => {
    let responder!: (c: Conteudo) => void
    const api = apiFalsa(() => new Promise((r) => (responder = r)))
    const { result } = renderizar(api)

    expect(result.current.origem).toBe('snapshot')
    expect(result.current.conteudo).toEqual(snapshot)

    responder(daApi)
    await waitFor(() => expect(result.current.origem).toBe('api'))
    expect(result.current.conteudo).toEqual(daApi)
  })

  it('API fora do ar: o snapshot continua', async () => {
    const { result } = renderizar(apiFalsa(() => Promise.reject(new Error('fora do ar'))))

    await waitFor(() => expect(result.current.falhou).toBe(true))
    expect(result.current.origem).toBe('snapshot')
    expect(result.current.conteudo).toEqual(snapshot)
  })

  it('o snapshot publicado tem todas as listas', () => {
    for (const lista of ['projetos', 'tags', 'competencias', 'contatos'] as const) {
      expect(Array.isArray(snapshot[lista])).toBe(true)
    }
  })
})
