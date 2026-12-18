/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Endereço da Portfolio API (ex.: a URL do Render). Padrão: http://localhost:8080 */
  readonly VITE_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
