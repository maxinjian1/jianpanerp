/** 赤三兵の説明文と SEO を差し替え前に戻す（2026-11-29 用户「替换图片、描述不要换」）。画像は新版のまま。 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const SHOP = env.SHOPIFY_STORE_DOMAIN;
const id = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/nanatsugawa/out/state.json'), 'utf8')).akasanpei;
const before = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/nanatsugawa/out/akasanpei-before.json'), 'utf8'));
let tok; async function token() { if (tok) return tok; const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }) }); if (!r.ok) throw new Error(`shopify token ${r.status}`); tok = (await r.json()).access_token; return tok; }
async function gql(query, variables = {}) { const r = await fetch(`https://${SHOP}/admin/api/${env.SHOPIFY_API_VERSION || '2026-10'}/graphql.json`, { method: 'POST', headers: { 'content-type': 'application/json', 'X-Shopify-Access-Token': await token() }, body: JSON.stringify({ query, variables }) }); const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400)); return j.data; }

const r = (await gql(`mutation($p:ProductUpdateInput!){ productUpdate(product:$p){ userErrors{ message } } }`, { p: { id, descriptionHtml: before.descriptionHtml, seo: before.seo } })).productUpdate;
if (r.userErrors.length) throw new Error(JSON.stringify(r.userErrors));
const p = (await gql('query($id:ID!){ product(id:$id){ descriptionHtml seo{title description} media(first:20){ nodes{ alt image: preview{ image{url} } } } } }', { id })).product;
console.log('description restored:', p.descriptionHtml === before.descriptionHtml, '| seo restored:', JSON.stringify(p.seo) === JSON.stringify(before.seo));
console.log('images:', p.media.nodes.map((n) => n.image.image.url.split('/').pop().split('?')[0]).join(', '));
