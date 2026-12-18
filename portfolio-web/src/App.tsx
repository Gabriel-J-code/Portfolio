import { useConteudo } from './data/useConteudo'

/** Página provisória: confere a camada de dados até o visual do Figma chegar. */
export default function App() {
  const { conteudo, origem, falhou } = useConteudo()

  return (
    <main>
      <h1>Gabriel_de_Jesus.dev</h1>
      <p>
        {origem === 'api'
          ? 'Dados atuais (API)'
          : falhou
            ? 'Snapshot (API indisponível)'
            : 'Snapshot (aguardando a API...)'}
      </p>
      <ul>
        <li>Projetos: {conteudo.projetos.length}</li>
        <li>Tags: {conteudo.tags.length}</li>
        <li>Competências: {conteudo.competencias.length}</li>
        <li>Contatos: {conteudo.contatos.length}</li>
        <li>Dados gerais: {conteudo.dadosGerais ? 'configurados' : 'não configurados'}</li>
      </ul>
    </main>
  )
}
