/** 赤三兵 メダイユをチャート線版に差し替え（2026-11-29 用户「这个可以、替换」）。価格・名称・バリアントは変えない。
 *  実行前の説明文と画像 URL は tools/nanatsugawa/out/akasanpei-before.json に保存。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const SHOP = env.SHOPIFY_STORE_DOMAIN;
const id = JSON.parse(fs.readFileSync(path.join(ROOT, 'tools/nanatsugawa/out/state.json'), 'utf8')).akasanpei;
let tok; async function token() { if (tok) return tok; const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }) }); if (!r.ok) throw new Error(`shopify token ${r.status}`); tok = (await r.json()).access_token; return tok; }
async function gql(query, variables = {}) { const r = await fetch(`https://${SHOP}/admin/api/${env.SHOPIFY_API_VERSION || '2026-10'}/graphql.json`, { method: 'POST', headers: { 'content-type': 'application/json', 'X-Shopify-Access-Token': await token() }, body: JSON.stringify({ query, variables }) }); const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400)); return j.data; }
const ue = (x, what) => { const e = x.userErrors || x.mediaUserErrors || []; if (e.length) throw new Error(what + ' ' + JSON.stringify(e)); return x; };
async function staged(file, name) {
  const buf = fs.readFileSync(file); const mime = file.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
  const su = await gql(`mutation($i:[StagedUploadInput!]!){ stagedUploadsCreate(input:$i){ stagedTargets{ url resourceUrl parameters{name value} } userErrors{message} } }`, { i: [{ filename: name, mimeType: mime, resource: 'IMAGE', fileSize: String(buf.length), httpMethod: 'POST' }] });
  const t = ue(su.stagedUploadsCreate, 'staged').stagedTargets[0]; const fd = new FormData(); for (const q of t.parameters) fd.append(q.name, q.value); fd.append('file', new Blob([buf], { type: mime }), name);
  const up = await fetch(t.url, { method: 'POST', body: fd }); if (!up.ok) throw new Error('staged upload ' + up.status);
  return t.resourceUrl;
}
const READ = 'query($id:ID!){ product(id:$id){ title descriptionHtml seo{title description} media(first:20){ nodes{ id status alt ... on MediaImage { image{url} } } } } }';

const A = 'docs/nanatsugawa/akasanpei';
const IMAGES = [
  ['chart/01-front.jpg', 'nanatsugawa-akasanpei-chart-front.jpg', '赤三兵 メダイユ 正面'],
  ['chart/worn.png', 'nanatsugawa-akasanpei-chart-worn.png', '赤三兵 メダイユ 着用イメージ'],
  ['chart/gift.png', 'nanatsugawa-akasanpei-chart-gift.png', '赤三兵 メダイユ ギフトイメージ'],
  ['chart/04-back.jpg', 'nanatsugawa-akasanpei-chart-back.jpg', '赤三兵 メダイユ 裏面の刻印例'],
  ['promo-tokyo/02-square-1200.jpg', 'nanatsugawa-akasanpei-chart-tokyo.jpg', '赤三兵 メダイユ イメージビジュアル'],
];
const spec = [['素材', 'K18（イエロー／ホワイト／ローズ）'], ['石', 'ルビー（チャート線のチャネルセッティング）'], ['仕上げ', '表：梨地の円板に、磨いた金の縁の線／裏：サテン仕上げ'], ['トップサイズ目安', '約20mm'], ['刻印', '裏面にロゴ・記念日・イニシャル（ご希望の方）'], ['画像の地金色', 'イエローゴールド']];
const html = '<p>円いメダイユを、ルビーの線が右上へ駆け上がります。上がって、ひと息ついて、また大きく上がる。そんな相場のかたちを写した一本です。名前の「赤三兵」は、江戸・堂島の米相場で生まれた上昇のしるしにちなみます。</p>'
  + '<p>円は、円満と、ご縁と、お金のめぐり。妻の胸元に、夫の相場への願いを。ご自身のお守りにも、節目の贈りものにも。</p>'
  + '<table class="nana-spec">' + spec.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('') + '</table>'
  + '<p>裏面の刻印をご希望の方は、カートの備考欄に内容をご記入ください。仕上がりと追加費用の有無を確認してご連絡します。他社のロゴ・商標は、権利者からのご注文または許諾がある場合に限り承ります。</p>'
  + '<p><small>※ 受注生産です。ご注文後、工房にて仕様を確認のうえ、お届け日をご連絡いたします（目安 4〜6 週間）。<br>※ 画像はデザインイメージです。実際の寸法・重量・石の数は仕上がりにより多少異なります。<br>※ 縁起物です。投資の成果を保証するものではありません。</small></p>';

const before = (await gql(READ, { id })).product;
const BK = path.join(ROOT, 'tools/nanatsugawa/out/akasanpei-before.json');
if (!fs.existsSync(BK)) fs.writeFileSync(BK, JSON.stringify(before, null, 1));

const media = [];
for (const [f, name, alt] of IMAGES) media.push({ originalSource: await staged(path.join(ROOT, A, f), name), mediaContentType: 'IMAGE', alt });
const created = ue((await gql(`mutation($id:ID!,$m:[CreateMediaInput!]!){ productCreateMedia(productId:$id, media:$m){ media{ id } mediaUserErrors{ field message } } }`, { id, m: media })).productCreateMedia, 'media').media.map((x) => x.id);

// 新しい画像が全部 READY になってから古い画像を外す
for (let i = 0; ; i++) {
  const nodes = (await gql(READ, { id })).product.media.nodes.filter((n) => created.includes(n.id));
  if (nodes.length === created.length && nodes.every((n) => n.status === 'READY')) break;
  if (i > 30 || nodes.some((n) => n.status === 'FAILED')) throw new Error('media not ready ' + nodes.map((n) => n.status));
  await new Promise((r) => setTimeout(r, 3000));
}
const old = before.media.nodes.map((n) => n.id);
ue((await gql(`mutation($id:ID!,$m:[ID!]!){ productDeleteMedia(productId:$id, mediaIds:$m){ mediaUserErrors{ message } } }`, { id, m: old })).productDeleteMedia, 'delete media');
ue((await gql(`mutation($p:ProductUpdateInput!){ productUpdate(product:$p){ userErrors{ message } } }`, { p: { id, descriptionHtml: html, seo: { title: '赤三兵 メダイユ｜K18 × ルビー｜NANATSUGAWA', description: '右肩上がりの相場の線をルビーで。K18 の円いメダイユ「赤三兵」。裏面の刻印も承ります。受注生産。' } } })).productUpdate, 'update');
const after = (await gql(READ, { id })).product;
console.log(after.title, after.media.nodes.map((n) => `${n.status}:${n.alt}`).join(' | '));
