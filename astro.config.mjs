import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://sagradaintegration.com',
  output: 'static',
  // directory format emits /about/index.html — clean URLs on ANY host, no rewrites needed
  // inlineStylesheets removes the render-blocking CSS request (biggest LCP lever)
  build: { format: 'directory', inlineStylesheets: 'always' },
  trailingSlash: 'ignore',
  image: {
    // sharp is the default service; kept explicit so builds fail loudly if it's missing
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
});
