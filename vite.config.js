import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { APP_VERSION } from './src/version.js';

// version.json: o app consulta para saber se está na versão mais recente.
const arquivoDeVersao = {
  name: 'arquivo-de-versao',
  generateBundle() {
    this.emitFile({ type: 'asset', fileName: 'version.json', source: JSON.stringify({ version: APP_VERSION }) });
  },
};

export default defineConfig({
  base: './',
  plugins: [
    react(),
    arquivoDeVersao,
    VitePWA({
      // A versão nova assume assim que é baixada; quem decide quando recarregar é a pessoa,
      // pela faixa "Atualizar" (ver src/Versao.jsx). O registro é feito em src/main.jsx.
      injectRegister: false,
      workbox: { skipWaiting: true, clientsClaim: true },
      includeAssets: ['neon-180.png'],
      manifest: {
        name: 'Matoba Fit',
        short_name: 'Fit',
        description: 'Registro de treinos',
        lang: 'pt-BR',
        start_url: './',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0A1124',
        theme_color: '#0A1124',
        icons: [
          { src: 'neon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any maskable' },
          { src: 'neon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any maskable' },
        ],
      },
    }),
  ],
});
