// Read-only deployment check: no view, reader ID, account or test comment is submitted.
import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';

const hugo = readFileSync('config/_default/hugo.toml', 'utf8');
const origin = new URL(process.argv[2] || hugo.match(/^baseURL\s*=\s*['"]([^'"]+)/m)[1]).origin;
async function get(url, options = {}) {
    const response = await fetch(url, { ...options, signal: AbortSignal.timeout(15000) });
    assert.ok(response.ok, `${url} 返回 HTTP ${response.status}，请核对部署地址及服务配置。`);
    return response;
}

try {
    const html = await (await get(origin)).text();
    const api = html.match(/\bdata-api=["']?([^\s"'<>]+)/)?.[1];
    assert.ok(api, '首页尚未接入 Worker。请设置 COMMUNITY_API_URL，然后重新构建 GitHub Pages。');
    const catalog = await (await get(`${origin}/community-posts.json`)).json();
    const posts = Object.keys(catalog);
    const post = posts.find(p => catalog[p].comments);
    const headers = { Origin: origin, 'Content-Type': 'application/json' };
    const response = await get(`${api}/v1/stats`, {
        method: 'POST', headers, body: JSON.stringify({ posts: post ? [post] : [] }),
    });
    assert.equal(response.headers.get('access-control-allow-origin'), origin, 'Worker 的 SITE_ORIGIN 不匹配。');
    const { stats, auth } = await response.json();
    assert.ok(Number.isInteger(stats?.['/']?.views) && Number.isInteger(stats['/'].readers), '全站统计格式不正确。');
    console.log(`统计已连接：${origin} → ${api}，已发布 ${posts.length} 篇文章。`);
    if (post) {
        assert.ok(Number.isInteger(stats[post]?.views) && Number.isInteger(stats[post]?.readers), '文章统计格式不正确。');
        const url = `${api}/v1/comments?post=${encodeURIComponent(post)}`;
        assert.ok(Array.isArray((await (await get(url, { headers })).json()).items), '评论列表格式不正确。');
        console.log(`评论读取正常：${post}`);
    }
    if (auth) {
        const issuer = `https://${auth.domain}/`;
        const discovery = await (await get(`${issuer}.well-known/openid-configuration`)).json();
        assert.equal(discovery.issuer, issuer, 'Auth0 issuer 不匹配。');
        console.log('Auth0 租户可达。请在浏览器验证用户名注册和两种第三方登录。');
    } else {
        console.log('只读模式：尚未配置 Auth0。');
    }
} catch (error) {
    console.error(error.message);
    process.exitCode = 1;
}
