import { createHash } from 'node:crypto';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

function devInlineScriptCspHashPlugin(): Plugin {
  return {
    name: 'dev-inline-script-csp-hash',
    apply: 'serve',
    transformIndexHtml: {
      order: 'post',
      handler(html) {
        const hashes: string[] = [];
        const inlineScriptRegex = /<script\b(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi;
        let match: RegExpExecArray | null;
        while ((match = inlineScriptRegex.exec(html)) !== null) {
          const code = match[1];
          if (code && code.trim().length > 0) {
            const digest = createHash('sha256').update(code, 'utf8').digest('base64');
            hashes.push(`'sha256-${digest}'`);
          }
        }
        if (hashes.length === 0) return html;
        return html.replace(
          /script-src 'self'/,
          `script-src 'self' ${hashes.join(' ')}`
        );
      },
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss(), devInlineScriptCspHashPlugin()],
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
  },
});
