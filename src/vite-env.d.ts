/// <reference types="vite/client" />
declare const __SITE_URL__: string

interface ImportMetaEnv {
  readonly VITE_NEWSLETTER_ENDPOINT?: string
  readonly VITE_CONTACT_ENDPOINT?: string
}
