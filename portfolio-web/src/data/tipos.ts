// Formato das respostas da Portfolio API (GET públicos).
// Os enums são uniões de strings com os mesmos valores da API (Java), então o
// JSON entra sem conversão. Campos opcionais chegam como `null` (Jackson).

export type TipoProjeto = 'PROFISSIONAL' | 'ACADEMICO'

export type CategoriaCompetencia = 'LINGUAGEM' | 'FERRAMENTA' | 'TECNICA' | 'SOFT_SKILL'

export type TipoContato = 'LINKEDIN' | 'GITHUB' | 'EMAIL' | 'CURRICULO'

export interface Tag {
  id: number
  nome: string
  /** `#RRGGBB` */
  cor: string
}

export interface ImagemProjeto {
  id: number
  url: string
  descricao: string | null
}

export interface Projeto {
  id: number
  titulo: string
  descricao: string
  tipo: TipoProjeto
  papel: string | null
  desafios: string | null
  capaUrl: string | null
  githubUrl: string | null
  visualizacaoUrl: string | null
  anoInicio: number
  anoFim: number | null
  /** Calculado pela API: "2023 – atual", "2024" ou "2022 – 2024". */
  periodo: string
  tags: Tag[]
  imagens: ImagemProjeto[]
}

export interface Competencia {
  id: number
  nome: string
  categoria: CategoriaCompetencia
  iconUrl: string | null
  /** `#RRGGBB`; gradientes, se houver, são derivados no front. */
  cor: string | null
}

export interface Contato {
  id: number
  tipo: TipoContato
  valor: string
  iconUrl: string | null
  /** Ordem de exibição. */
  ordem: number
}

export interface DadosGerais {
  texto: string
  disponibilidade: string | null
  fotoUrl: string | null
}

/** Todo o conteúdo do site. Também é o formato do snapshot (`conteudo.json`). */
export interface Conteudo {
  /** `null` enquanto não for configurado no painel (a API responde 404). */
  dadosGerais: DadosGerais | null
  projetos: Projeto[]
  tags: Tag[]
  competencias: Competencia[]
  contatos: Contato[]
}
