const baseURL = process.env.NUXT_APP_BASE_URL || '/'

export default defineNuxtConfig({
  compatibilityDate: '2025-07-01',
  future: {
    compatibilityVersion: 4,
  },
  ssr: false,
  devtools: { enabled: false },
  css: ['~/assets/css/fonts.css', '~/assets/css/main.css'],

  components: [{ path: '~/components', pathPrefix: false }],

  // На GitHub Pages (static) API обслуживает клиентский fallback с тем же обработчиком.
  // В dev/node-режиме работают настоящие Nitro-роуты server/api/**.
  runtimeConfig: {
    public: {
      staticApi: process.env.NUXT_STATIC_API === '1',
    },
  },

  app: {
    baseURL,
    head: {
      htmlAttrs: { lang: 'ru' },
      title: 'WorkFlow — система заявок',
      meta: [
        { name: 'description', content: 'WorkFlow — система управления заявками. UI-прототип на Nuxt 4.' },
        { name: 'theme-color', content: '#17153a' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1, viewport-fit=cover' },
      ],
    },
  },

  typescript: {
    strict: true,
    typeCheck: false,
  },
})