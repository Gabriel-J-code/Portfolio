import { useQuery } from '@tanstack/react-query'
import { apiPadrao, type PortfolioApi } from './api'
import snapshotJson from './conteudo.json'
import type { Conteudo } from './tipos'

/**
 * Snapshot gerado pelo workflow do GitHub Actions a partir dos GET públicos e
 * embutido no bundle no build: aparece na hora, sem esperar a API acordar.
 */
export const snapshot = snapshotJson as Conteudo

export type OrigemConteudo = 'snapshot' | 'api'

/**
 * Stale-while-revalidate: devolve o snapshot imediatamente e, em paralelo,
 * busca a API; quando ela responde, troca pelos dados atuais. Se a API
 * falhar, o snapshot continua na tela.
 */
export function useConteudo(api: PortfolioApi = apiPadrao) {
  const query = useQuery({
    queryKey: ['conteudo'],
    queryFn: () => api.buscarConteudo(),
    initialData: snapshot,
    // "Atualizado em 0" = antigo: o TanStack considera o snapshot velho e
    // busca a API assim que a página abre.
    initialDataUpdatedAt: 0,
  })

  const origem: OrigemConteudo = query.dataUpdatedAt === 0 ? 'snapshot' : 'api'
  return { conteudo: query.data, origem, falhou: query.isError }
}
