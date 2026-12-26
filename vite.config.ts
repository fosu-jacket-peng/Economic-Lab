import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  base:'./',
  plugins:[react(),tailwindcss()],
  build:{
    rollupOptions:{
      output:{
        manualChunks(id){
          for(const library of ['echarts','zrender','katex','zod']){
            if(id.includes('/node_modules/'+library+'/'))return library;
          }
        },
      },
    },
  },
});
