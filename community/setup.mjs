import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { createInterface } from 'node:readline/promises';

const file = 'community/wrangler.production.jsonc';
if (existsSync(file)) {
    console.log(`生产配置已存在：${file}。请直接编辑该文件，然后执行 npm run deploy:api。`);
    process.exit(0);
}
const config = JSON.parse(readFileSync('community/wrangler.jsonc', 'utf8'));
const hugo = readFileSync('config/_default/hugo.toml', 'utf8');
config.vars.SITE_ORIGIN = new URL(hugo.match(/^baseURL\s*=\s*['"]([^'"]+)/m)[1]).origin;
const cli = createInterface({ input: process.stdin, output: process.stdout });
async function ask(label, valid, optional = false) {
    for (;;) {
        const value = (await cli.question(label + '：')).trim();
        if ((!value && optional) || valid.test(value)) return value;
        console.log('格式不正确，请重新输入。');
    }
}

try {
    console.log(`站点：${config.vars.SITE_ORIGIN}，Auth0 API Identifier：${config.vars.AUTH0_AUDIENCE}`);
    config.d1_databases[0].database_id = await ask('Cloudflare D1 的 database_id',
        /^(?!0{8}-0{4}-0{4}-0{4}-0{12}$)[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i);
    config.vars.AUTH0_DOMAIN = await ask('Auth0 Domain（不含 https://，留空仅开启统计和公开阅读）',
        /^[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i, true);
    if (config.vars.AUTH0_DOMAIN) {
        config.vars.AUTH0_CLIENT_ID = await ask('Auth0 SPA 的公开 Client ID（不是 Client Secret）', /^[A-Za-z0-9_-]{8,64}$/);
        config.vars.ADMIN_SUB = await ask('博主 Auth0 User ID（可登录一次后再补）', /^(auth0|github|google-oauth2)\|\S+$/, true);
        if (config.vars.ADMIN_SUB) {
            const review = await ask('是否先审核再展示评论？[y/N]', /^[yn]$/i, true);
            config.vars.MODERATE_COMMENTS = String(review.toLowerCase() === 'y');
        }
    }
    writeFileSync(file, JSON.stringify(config, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
    console.log(`已生成 ${file}。下一步：npm run deploy:api`);
} finally {
    cli.close();
}
