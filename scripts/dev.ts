import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { handle, type Env } from '../apps/api/src/index';

// Local adapter for the same Fetch handler deployed as a Worker. No production
// authentication bypass, paid provider call, or persistent database is enabled.
const env: Env = { APP_ENV: 'development' };
const server = createServer(async (incoming, outgoing) => {
  try {
    const headers = new Headers();
    for (const [name, value] of Object.entries(incoming.headers))
      if (value) headers.set(name, Array.isArray(value) ? value.join(', ') : value);
    let body: ReadableStream<Uint8Array> | undefined;
    if (incoming.method !== 'GET' && incoming.method !== 'HEAD') {
      body = new ReadableStream({
        start(controller) {
          incoming.on('data', (chunk) => controller.enqueue(new Uint8Array(chunk)));
          incoming.on('end', () => controller.close());
          incoming.on('error', (error) => controller.error(error));
        },
        cancel() {
          incoming.destroy();
        },
      });
    }
    const request = new Request(`http://127.0.0.1:4318${incoming.url}`, {
      method: incoming.method,
      headers,
      body,
      ...(body ? { duplex: 'half' } : {}),
    } as RequestInit);
    const response = await handle(request, env);
    outgoing.writeHead(response.status, Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch {
    outgoing.writeHead(500);
    outgoing.end('Local request failed.');
  }
});
server.listen(4318, '127.0.0.1', () =>
  console.log('Prompt Brio sample API: http://127.0.0.1:4318'),
);
server.on('error', (error) => {
  console.error(error.message);
  process.exit(1);
});
const web = spawn(
  process.execPath,
  ['node_modules/vite/bin/vite.js', '--config', 'apps/web/vite.config.ts'],
  { stdio: 'inherit' },
);
let stopping = false;
function stop(code = 0) {
  if (stopping) return;
  stopping = true;
  web.kill('SIGTERM');
  server.close(() => process.exit(code));
}
web.on('exit', (code) => stop(code || 0));
process.on('SIGINT', () => stop());
process.on('SIGTERM', () => stop());
