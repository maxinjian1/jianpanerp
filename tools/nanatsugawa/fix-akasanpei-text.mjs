/** 赤三兵：説明文のうち新しい画像（チャート線版）と合わない 4 か所だけを置き換える（2026-11-30 用户「只改这几处」）。他の文は触らない。 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const SHOP = env.SHOPIFY_STORE_DOMAIN;
const id = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/nanatsugawa/out/state.json'), 'utf8')).akasanpei;
let tok; async function token() { if (tok) return tok; const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }) }); if (!r.ok) throw new Error(`shopify token ${r.status}`); tok = (await r.json()).access_token; return tok; }
async function gql(query, variables = {}) { const r = await fetch(`https://${SHOP}/admin/api/${env.SHOPIFY_API_VERSION || '2026-10'}/graphql.json`, { method: 'POST', headers: { 'content-type': 'application/json', 'X-Shopify-Access-Token': await token() }, body: JSON.stringify({ query, variables }) }); const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400)); return j.data; }

const DESC = [
  ['三本のルビーは、続けて上がる陽線「赤三兵」。', 'ルビーを連ねた右肩上がりの線は、続けて上がる陽線「赤三兵」。'],
  ['右肩上がりに流れる川とともに円いメダイユに納めました。', '一本のチャートとして円いメダイユに納めました。'],
  ['ルビー（三列のチャネルセッティング）', 'ルビー（チャート線に沿ったチャネルセッティング）'],
  ['表：槌目×鏡面の川線／裏：鏡面', '表：マット×鏡面の縁／裏：サテン'],
];
const SEO = ['三本のルビーの陽線「赤三兵」と右肩上がりの川。', 'ルビーを連ねた右肩上がりのチャート線で描く陽線「赤三兵」。'];

const cur = (await gql('query($id:ID!){ product(id:$id){ descriptionHtml seo{title description} } }', { id })).product;
fs.writeFileSync(path.join(ROOT, 'tools/nanatsugawa/out/akasanpei-before-fix.json'), JSON.stringify(cur, null, 1));
let html = cur.descriptionHtml;
for (const [a, b] of DESC) { if (!html.includes(a)) throw new Error('not found: ' + a); html = html.replace(a, b); }
if (!cur.seo.description.includes(SEO[0])) throw new Error('seo not found');
const seo = { title: cur.seo.title, description: cur.seo.description.replace(SEO[0], SEO[1]) };

const r = (await gql(`mutation($p:ProductUpdateInput!){ productUpdate(product:$p){ userErrors{ message } } }`, { p: { id, descriptionHtml: html, seo } })).productUpdate;
if (r.userErrors.length) throw new Error(JSON.stringify(r.userErrors));
const p = (await gql('query($id:ID!){ product(id:$id){ descriptionHtml seo{title description} media(first:20){ nodes{ preview{ image{url} } } } } }', { id })).product;
console.log('desc ok:', p.descriptionHtml === html, '| seo ok:', p.seo.description === seo.description);
console.log('left old words:', ['三本', '川', '三列', '槌目'].filter((w) => p.descriptionHtml.includes(w) || p.seo.description.includes(w)));
console.log('images:', p.media.nodes.length);
