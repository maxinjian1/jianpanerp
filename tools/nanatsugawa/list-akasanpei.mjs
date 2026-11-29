/** 赤三兵 メダイユを Shopify に出品（2026-11-29 用户「上架」、¥288,000）。
 *   node tools/nanatsugawa/list-akasanpei.mjs   … 作成・公開・コレクション先頭へ（state.json に ID、二重作成しない）
 * 周年表記は根拠確認まで入れない。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const SHOP = env.SHOPIFY_STORE_DOMAIN;
const SF = path.join(ROOT, 'tools/nanatsugawa/out/state.json');
const st = JSON.parse(fs.readFileSync(SF, 'utf8'));
const save = () => fs.writeFileSync(SF, JSON.stringify(st, null, 1));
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

const A = 'docs/nanatsugawa/akasanpei';
const IMAGES = [
  ['listing/01-front.jpg', 'nanatsugawa-akasanpei-front.jpg', '赤三兵 メダイユ 正面'],
  ['medal-worn.png', 'nanatsugawa-akasanpei-worn.png', '赤三兵 メダイユ 着用イメージ'],
  ['medal-gift.png', 'nanatsugawa-akasanpei-gift.png', '赤三兵 メダイユ ギフトイメージ'],
  ['round-back-logo.png', 'nanatsugawa-akasanpei-back.png', '赤三兵 メダイユ 裏面の刻印例'],
  ['listing/05-scene.jpg', 'nanatsugawa-akasanpei-scene.jpg', '赤三兵 メダイユ イメージビジュアル'],
];
const handle = 'akasanpei-medaille';
const title = '赤三兵 メダイユ';
const spec = [['素材', 'K18（イエロー／ホワイト／ローズ）'], ['石', 'ルビー（三列のチャネルセッティング）'], ['仕上げ', '表：槌目×鏡面の川線／裏：鏡面'], ['トップサイズ目安', '約20mm'], ['刻印', '裏面にロゴ・記念日・イニシャル（ご希望の方）'], ['画像の地金色', 'イエローゴールド']];
const html = '<p>三本のルビーは、続けて上がる陽線「赤三兵」。江戸・堂島の米相場で生まれた上昇のしるしを、右肩上がりに流れる川とともに円いメダイユに納めました。</p>'
  + '<p>円は、円満と、ご縁と、お金のめぐり。妻の胸元に、夫の相場への願いを。ご自身のお守りにも、節目の贈りものにも。</p>'
  + '<table class="nana-spec">' + spec.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('') + '</table>'
  + '<p>裏面の刻印をご希望の方は、カートの備考欄に内容をご記入ください。仕上がりと追加費用の有無を確認してご連絡します。他社のロゴ・商標は、権利者からのご注文または許諾がある場合に限り承ります。</p>'
  + '<p><small>※ 受注生産です。ご注文後、工房にて仕様を確認のうえ、お届け日をご連絡いたします（目安 4〜6 週間）。<br>※ 画像はデザインイメージです。実際の寸法・重量・石の数は仕上がりにより多少異なります。<br>※ 縁起物です。投資の成果を保証するものではありません。</small></p>';
const METAL = ['K18 イエローゴールド', 'K18 ホワイトゴールド', 'K18 ローズゴールド'];

if (!st.akasanpei) {
  const files = [];
  for (const [f, name, alt] of IMAGES) files.push({ originalSource: await staged(path.join(ROOT, A, f), name), contentType: 'IMAGE', alt });
  const variants = METAL.map((m) => ({ price: '288000', taxable: true, inventoryPolicy: 'CONTINUE', inventoryItem: { tracked: false, requiresShipping: true }, optionValues: [{ optionName: '素材', name: m }] }));
  const r = await gql(`mutation($p:ProductSetInput!){ productSet(synchronous:true, input:$p){ product{ id } userErrors{ field message } } }`, { p: {
    title, handle, status: 'ACTIVE', vendor: 'NANATSUGAWA', productType: 'ネックレス', tags: ['nanatsugawa', 'nanatsugawa-necklace', 'akasanpei'],
    descriptionHtml: html, productOptions: [{ name: '素材', values: METAL.map((name) => ({ name })) }], variants, files,
    seo: { title: `${title}｜K18 × ルビー｜NANATSUGAWA`, description: '三本のルビーの陽線「赤三兵」と右肩上がりの川。K18 の円いメダイユ。裏面の刻印も承ります。受注生産。' } } });
  st.akasanpei = ue(r.productSet, 'productSet').product.id; save();
}
const id = st.akasanpei;
const pubs = (await gql('{ publications(first:20){ nodes{ id name } } }')).publications.nodes;
const os = pubs.find((p) => /online store|オンラインストア/i.test(p.name));
ue((await gql(`mutation($id:ID!,$i:[PublicationInput!]!){ publishablePublish(id:$id,input:$i){ userErrors{message} } }`, { id, i: [{ publicationId: os.id }] })).publishablePublish, 'publish');
await new Promise((r) => setTimeout(r, 5000));
for (const h of ['nanatsugawa-necklace', 'nanatsugawa-all']) {
  const c = (await gql(`query($q:String!){ collections(first:1, query:$q){ nodes{ id handle sortOrder } } }`, { q: `handle:${h}` })).collections.nodes[0];
  if (!c) { console.log('collection missing', h); continue; }
  const r = (await gql(`mutation($id:ID!,$m:[MoveInput!]!){ collectionReorderProducts(id:$id, moves:$m){ userErrors{message} } }`, { id: c.id, m: [{ id, newPosition: '0' }] })).collectionReorderProducts;
  console.log(h, c.sortOrder, r.userErrors.length ? JSON.stringify(r.userErrors) : 'moved to top');
}
console.log('done', id);
