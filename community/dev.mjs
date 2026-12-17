import { spawn } from 'node:child_process';
import { resolve } from 'node:path';

const api = spawn(process.execPath, [
    'node_modules/wrangler/bin/wrangler.js', 'dev', '--local', '--config', 'community/wrangler.jsonc',
    '--ip', '127.0.0.1', '--port', '8787', '--no-show-interactive-dev-session',
], { stdio: 'inherit' });
const site = spawn('hugo', [
    'server', '--renderToMemory', '--noBuildLock', '--disableFastRender',
    '--baseURL', 'http://localhost:1313/', '--port', '1313',
], {
    stdio: 'inherit',
    env: {
        ...process.env,
        HUGO_RESOURCEDIR: resolve('community/.wrangler/hugo'),
        HUGO_PARAMS_COMMUNITY_APIURL: 'http://127.0.0.1:8787',
    },
});

function stop() {
    if (api.exitCode === null) api.kill();
    if (site.exitCode === null) site.kill();
}
for (const child of [api, site]) {
    child.once('error', err => { console.error(err.message); process.exitCode = 1; stop(); });
    child.once('exit', code => { if (code) process.exitCode = code; stop(); });
}
process.once('SIGINT', stop);
process.once('SIGTERM', stop);
