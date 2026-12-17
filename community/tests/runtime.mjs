// An isolated Workers runtime with real D1 migrations. Only outbound requests to
// the published-post catalog and the test tenant's public key set are replaced.
import { readFileSync, readdirSync } from 'node:fs';
import { build } from 'esbuild';
import { exportJWK, generateKeyPair, SignJWT } from 'jose';
import { convertV4MiniflareOptions, Miniflare, Response } from 'miniflare';
import wrangler from 'wrangler';

const config = JSON.parse(readFileSync('community/wrangler.jsonc', 'utf8'));
const bundle = await build({
    entryPoints: ['community/src/worker.ts'], bundle: true, format: 'esm', target: 'es2022', write: false,
});
const { privateKey, publicKey } = await generateKeyPair('RS256');
const key = { ...await exportJWK(publicKey), kid: 'local', alg: 'RS256', use: 'sig' };
export const issuer = 'https://blog-auth.example/';
export const clientId = 'local-client';
export const audience = config.vars.AUTH0_AUDIENCE;
export const author = 'github|owner';

export function sign(sub, options = {}) {
    return new SignJWT({ sub, azp: clientId, scope: 'openid profile', aud: audience, ...options })
        .setIssuer(issuer).setIssuedAt().setExpirationTime('1h')
        .setProtectedHeader({ alg: 'RS256', kid: key.kid }).sign(privateKey);
}

export async function testRuntime(catalog, options = {}) {
    const bindings = {
        ...config.vars, AUTH0_DOMAIN: new URL(issuer).hostname, AUTH0_CLIENT_ID: clientId,
        ADMIN_SUB: author, ...options,
    };
    const mf = new Miniflare(convertV4MiniflareOptions({
        modules: true, script: bundle.outputFiles[0].text, compatibilityDate: config.compatibility_date,
        cf: false, host: '127.0.0.1', port: 0, d1Databases: ['DB'], bindings,
        ratelimits: Object.fromEntries(config.ratelimits.map(({ name, ...settings }) => [name, settings])),
        outboundService(request) {
            if (request.url === `${issuer}.well-known/jwks.json`) return Response.json({ keys: [key] });
            if (request.url === `${bindings.SITE_ORIGIN}/community-posts.json`) return Response.json(catalog);
            throw new Error(`Unexpected service: ${request.url}`);
        },
    }));
    try {
        const db = await mf.getD1Database('DB');
        for (const file of readdirSync('community/migrations').filter(f => f.endsWith('.sql')).sort()) {
            const commands = wrangler.unstable_splitSqlQuery(readFileSync(`community/migrations/${file}`, 'utf8'));
            await db.batch(commands.map(sql => db.prepare(sql)));
        }
        return mf;
    } catch (error) {
        await mf.dispose();
        throw error;
    }
}
