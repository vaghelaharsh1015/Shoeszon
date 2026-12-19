import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const ANSI = {
  reset: '\x1b[0m',
  dim: '\x1b[90m',
  bold: '\x1b[1m',
  error: '\x1b[31m', // Red
  success: '\x1b[32m', // Green
  warn: '\x1b[33m', // Yellow / Amber
  nav: '\x1b[34m', // Blue
  carousel: '\x1b[35m', // Magenta / Purple
  info: '\x1b[36m', // Cyan
};

function terminalActivityLoggerPlugin() {
  return {
    name: 'shoeszon-terminal-activity-logger',
    configureServer(server) {
      server.middlewares.use('/__log', (req, res, next) => {
        if (req.method !== 'POST') return next();
        let body = '';
        req.on('data', (chunk) => {
          body += chunk;
        });
        req.on('end', () => {
          try {
            const entry = JSON.parse(body || '{}');
            const time = new Date(
              entry.timestamp || Date.now()
            ).toLocaleTimeString();
            const color = ANSI[entry.level] || ANSI.info;
            const detailsStr = entry.details
              ? ` ${ANSI.dim}${JSON.stringify(entry.details)}${ANSI.reset}`
              : '';
            console.log(
              `${ANSI.dim}[${time}]${ANSI.reset} ${color}${ANSI.bold}[${
                entry.category || 'APP'
              }]${ANSI.reset} ${color}${entry.action || 'Event'}${
                ANSI.reset
              }${detailsStr}`
            );
          } catch {
            // Ignore malformed log payloads
          }
          res.statusCode = 204;
          res.end();
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), terminalActivityLoggerPlugin()],
  server: {
    port: 5173,
  },
});
