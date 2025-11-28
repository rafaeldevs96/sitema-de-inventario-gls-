import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

export default defineConfig({
  // Y ASEGÚRATE DE QUE ESTA SECCIÓN ESTÉ
  integrations: [react()], 
});
