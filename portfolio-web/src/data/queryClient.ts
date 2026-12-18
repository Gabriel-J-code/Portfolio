import { QueryClient } from '@tanstack/react-query'

export function criarQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // O conteúdo muda raramente: depois de buscado, vale por 10 min.
        staleTime: 10 * 60 * 1000,
        // Não acordar a API toda vez que a aba volta a ter foco.
        refetchOnWindowFocus: false,
        // Uma nova tentativa basta: o timeout já cobre a API acordando.
        retry: 1,
      },
    },
  })
}
