/** NANATSUGAWA（18K ジュエリー）を anetmc.com の Shopify に用意する。何度流しても重複しない（out/state.json に ID を記録）。
 *   node tools/nanatsugawa/setup-shop.mjs
 * - 商品 4 点は DRAFT で作る（公開はユーザー確認後）。素材は nanatukawa/shop-assets/（自社デザインのみ。products/ の他社素材は使わない）
 * - スマートコレクション（タグ nanatsugawa-*）、ページ（ブランドストーリー / オーダーメイド / 会社概要）
 * - テーマ用画像（hero / story / logo）は Files に上げ、theme 設定で shopify://shop_images/<name> として使う
 * - 既存テーマ「Rise - ANET v7」を複製して非公開テーマ「NANATSUGAWA v1」を作る
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const SHOP = env.SHOPIFY_STORE_DOMAIN;
const A = path.join(ROOT, 'nanatukawa/shop-assets');
const OUT = path.join(ROOT, 'tools/nanatsugawa/out'); fs.mkdirSync(OUT, { recursive: true });
const SF = path.join(OUT, 'state.json');
const st = fs.existsSync(SF) ? JSON.parse(fs.readFileSync(SF, 'utf8')) : {};
const save = () => fs.writeFileSync(SF, JSON.stringify(st, null, 1));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let tok; async function token() { if (tok) return tok; const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }) }); if (!r.ok) throw new Error(`shopify token ${r.status}`); tok = (await r.json()).access_token; return tok; }
async function gql(query, variables = {}) { const r = await fetch(`https://${SHOP}/admin/api/${env.SHOPIFY_API_VERSION || '2026-10'}/graphql.json`, { method: 'POST', headers: { 'content-type': 'application/json', 'X-Shopify-Access-Token': await token() }, body: JSON.stringify({ query, variables }) }); const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400)); return j.data; }
const ue = (x, what) => { const e = x.userErrors || x.mediaUserErrors || []; if (e.length) throw new Error(what + ' ' + JSON.stringify(e)); return x; };

async function staged(file) {
  const buf = fs.readFileSync(path.join(A, file)); const name = 'nanatsugawa-' + file;
  const su = await gql(`mutation($i:[StagedUploadInput!]!){ stagedUploadsCreate(input:$i){ stagedTargets{ url resourceUrl parameters{name value} } userErrors{message} } }`, { i: [{ filename: name, mimeType: 'image/jpeg', resource: 'IMAGE', fileSize: String(buf.length), httpMethod: 'POST' }] });
  const t = ue(su.stagedUploadsCreate, 'staged').stagedTargets[0]; const fd = new FormData(); for (const q of t.parameters) fd.append(q.name, q.value); fd.append('file', new Blob([buf], { type: 'image/jpeg' }), name);
  const up = await fetch(t.url, { method: 'POST', body: fd }); if (!up.ok) throw new Error('staged upload ' + up.status);
  return { src: t.resourceUrl, name };
}

const SPEC = (rows) => '<table class="nana-spec">' + rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('') + '</table>';
const NOTE = '<p><small>※ 受注生産のため、お届けまでのお日にちはご注文後にご案内いたします。地金・石・サイズのご相談は「オーダーメイド」ページから承ります。<br>※ 画像はイメージです。天然ダイヤモンドのため、輝きや色味は一点ごとに異なります。</small></p>';
const METAL = ['K18 イエローゴールド', 'K18 ホワイトゴールド', 'K18 ローズゴールド'];
const PRODUCTS = [
  { key: 'ring', handle: 's7-curve-ring', title: 'S7 カーブリング', type: 'リング', price: '148000', tag: 'nanatsugawa-ring', sizes: ['7号', '9号', '11号', '13号', '15号'],
    imgs: ['ring-1.jpg', 'ring-2.jpg', 'ring-3.jpg', 'ring-4.jpg', 'ring-5.jpg', 'ring-6.jpg'],
    html: '<p>ブランドの「7」の流れを、やわらかく連なる曲線で表現した 18K ゴールドリング。すべてのラインを丸みのあるフォルムに仕上げ、肌にやさしく、日常にも特別なシーンにも心地よく寄り添います。</p><p>ふたつの流れが出会い、ひとつの輝きとなる。重ねても、ひとつでも美しく。</p>' + SPEC([['素材', '18K（イエロー／ホワイト／ローズ）'], ['石', '天然ダイヤモンド（約0.05〜0.20ct 目安）'], ['幅', '約2.0〜6.0mm'], ['特徴', 'すべてのエッジを丸く仕上げたやさしい曲線・重ね付け対応'], ['刻印', '内側に NANATSUGAWA ロゴと K18']]) },
  { key: 'bangle', handle: 's7-flow-bangle', title: 'S7 フローバングル', type: 'バングル', price: '298000', tag: 'nanatsugawa-bracelet',
    imgs: ['bangle-1.jpg', 'bangle-2.jpg', 'bangle-3.jpg', 'bangle-4.jpg', 'bangle-5.jpg', 'bangle-6.jpg'],
    html: '<p>ブランドの「7」の曲線をやわらかく再解釈した、18K ゴールドのバングル。流れる水のような曲線が、手元にやわらかな存在感を。すべてのラインをなめらかに仕上げ、日常から特別なシーンまで心地よく寄り添います。</p>' + SPEC([['素材', '18K（イエロー／ホワイト／ローズ）'], ['石', '天然ダイヤモンド（約0.10〜0.30ct 目安）'], ['幅', '約3.0〜7.0mm（最大部）'], ['内径', '約16〜17cm（調整相談可）'], ['特徴', 'すべてのエッジを丸く仕上げた肌にやさしい設計']]) },
  { key: 'hoop', handle: 's7-flow-earrings', title: 'S7 フローイヤリング', type: 'イヤリング', price: '168000', tag: 'nanatsugawa-earrings',
    imgs: ['hoop-1.jpg', 'hoop-2.jpg', 'hoop-3.jpg'],
    html: '<p>やわらかく交わるラインが、顔まわりに上品な輝きを。ブランドの「7」の流れを曲線で表現したフープ。18K ゴールドの上質な輝きと、肌になじむ丸みのあるフォルムで、デイリーにもフォーマルにも。</p>' + SPEC([['素材', '18K（イエロー／ホワイト／ローズ）'], ['石', '天然ダイヤモンド（0.01〜0.20ct 目安）'], ['サイズ', '外径 約14〜18mm'], ['特徴', '軽やかで快適な着け心地']]) },
  { key: 'stud', handle: 's7-stud-pierce', title: 'S7 スタッドピアス', type: 'ピアス', price: '88000', tag: 'nanatsugawa-earrings',
    imgs: ['stud-1.jpg', 'stud-2.jpg'],
    html: '<p>「7」のシルエットをそのまま耳元に。小ぶりで毎日着けやすい、18K ゴールドのスタッドピアス。ダイヤモンドのラインが、さりげなく光をとらえます。</p>' + SPEC([['素材', '18K（イエロー／ホワイト／ローズ）'], ['石', '天然ダイヤモンド（0.01〜0.20ct 目安）'], ['サイズ', '高さ 約6〜8mm'], ['特徴', 'デイリーにもフォーマルにも']]) },
];

// 1) 商品
for (const p of PRODUCTS) {
  if (st[p.key]) { console.log('skip product', p.handle); continue; }
  const media = []; for (const f of p.imgs) { const s = await staged(f); media.push({ originalSource: s.src, mediaContentType: 'IMAGE', alt: `NANATSUGAWA ${p.title}` }); }
  const options = [{ name: '素材', values: METAL.map((name) => ({ name })) }];
  if (p.sizes) options.push({ name: 'サイズ', values: p.sizes.map((name) => ({ name })) });
  const combos = p.sizes ? METAL.flatMap((m) => p.sizes.map((s) => [m, s])) : METAL.map((m) => [m]);
  const variants = combos.map((c) => ({ price: p.price, taxable: true, inventoryPolicy: 'CONTINUE', inventoryItem: { tracked: false, requiresShipping: true }, optionValues: c.map((v, i) => ({ optionName: options[i].name, name: v })) }));
  const r = await gql(`mutation($p:ProductSetInput!){ productSet(synchronous:true, input:$p){ product{ id handle } userErrors{ field message } } }`, { p: {
    title: p.title, handle: p.handle, status: 'DRAFT', vendor: 'NANATSUGAWA', productType: p.type, tags: ['nanatsugawa', p.tag, 'S7'],
    descriptionHtml: p.html + NOTE, productOptions: options, variants, files: media.map((m) => ({ originalSource: m.originalSource, contentType: 'IMAGE', alt: m.alt })),
    seo: { title: `${p.title}｜18K ゴールド｜NANATSUGAWA`, description: p.html.replace(/<[^>]+>/g, '').slice(0, 140) } } });
  st[p.key] = ue(r.productSet, 'productSet ' + p.handle).product.id; save(); console.log('product', p.handle, st[p.key]);
}

// 2) スマートコレクション（タグ条件）
const COLS = [['nanatsugawa-all', 'COLLECTION', 'nanatsugawa', 'NANATSUGAWA の 18K ゴールドジュエリー。「7」と川の流れをモチーフにした S7 コレクション。'],
  ['nanatsugawa-ring', 'RING', 'nanatsugawa-ring', ''], ['nanatsugawa-bracelet', 'BRACELET', 'nanatsugawa-bracelet', ''], ['nanatsugawa-earrings', 'EARRINGS', 'nanatsugawa-earrings', ''], ['nanatsugawa-necklace', 'NECKLACE', 'nanatsugawa-necklace', '']];
for (const [handle, title, tag, desc] of COLS) {
  if (st['col:' + handle]) continue;
  const r = await gql(`mutation($c:CollectionInput!){ collectionCreate(input:$c){ collection{ id } userErrors{ message } } }`, { c: { handle, title, descriptionHtml: desc && `<p>${desc}</p>`, ruleSet: { appliedDisjunctively: false, rules: [{ column: 'TAG', relation: 'EQUALS', condition: tag }] } } });
  st['col:' + handle] = ue(r.collectionCreate, 'collection ' + handle).collection.id; save(); console.log('collection', handle);
}

// 3) テーマ用画像を Files に
for (const f of ['hero-1.jpg', 'story-1.jpg', 'logo-1.jpg', 'hero-full.jpg']) {
  if (st['file:' + f]) continue;
  // アプリに write_files が無いので、非公開 DRAFT 商品に画像を付けて CDN URL を得る（host-images.mjs と同じ方式）
  if (!st.holder) { const h = await gql(`mutation{ productCreate(product:{ title:"NANATSUGAWA 画像ホスト（非公開・削除禁止）", status:DRAFT, tags:["internal-image-host"] }){ product{ id } userErrors{message} } }`); st.holder = ue(h.productCreate, 'holder').product.id; save(); }
  const s = await staged(f);
  const m = await gql(`mutation($id:ID!,$m:[CreateMediaInput!]!){ productCreateMedia(productId:$id, media:$m){ media{ id } mediaUserErrors{message} } }`, { id: st.holder, m: [{ originalSource: s.src, mediaContentType: 'IMAGE', alt: 'NANATSUGAWA' }] });
  const id = ue(m.productCreateMedia, 'media').media[0].id;
  let url; for (let i = 0; i < 30 && !url; i++) { await sleep(2000); const q = await gql(`query($id:ID!){ node(id:$id){ ... on MediaImage { status image{ url } } } }`, { id }); if (q.node?.status === 'READY') url = q.node.image.url.split('?')[0]; }
  st['file:' + f] = { id, url, ref: `shopify://shop_images/${url.split('/').pop()}` }; save(); console.log('file', f, url);
}

// 4) ページ
const P = (t) => t.trim().split(/\n\n+/).map((x) => `<p>${x.replace(/\n/g, '<br>')}</p>`).join('');
const PAGES = [
  ['brand-story', 'BRAND STORY｜ブランドストーリー', P(`
NANATSUGAWA が大切にするのは、幸運を待つのではなく、自分らしい一歩とともに巡らせていくこと。

数字の「7」が象徴する幸運と、水がもたらす豊かさの流れ。その二つのイメージを重ね、ロゴには「7」と川の流れを思わせる曲線を描きました。

身につける方の願いや人生の節目に寄り添うジュエリーを。日々の選択に静かな自信を添え、幸運と豊かさが巡る人生を表現します。

日本らしい余白の美意識を大切に、日本から世界へ。

NANATSUGAWA — 幸運が、流れはじめる。`) + '<h3>Our Story</h3>' + P(`
At NANATSUGAWA, we see good fortune as a current—gathered through the choices we make and the moments we share.

Inspired by the lucky symbolism of seven and the flowing nature of water, our emblem brings the shape of a 7 together with the line of a river.

We offer jewelry to accompany personal wishes and meaningful milestones—a quiet reminder to trust your path and welcome the abundance that flows along it. Guided by a refined Japanese sensibility, NANATSUGAWA is for those who carry their own story, wherever life takes them.

NANATSUGAWA — Let good fortune flow.`) + '<h3>Design Concept</h3><p>水の流れ（Flow）・余白の美（Ma）・豊かさ（Abundance）・節目（Milestone）・幸運の 7（Lucky Seven）</p><h3>Material</h3><p>K18 イエローゴールド／K18 ホワイトゴールド／K18 ローズゴールド／天然ダイヤモンド</p>'],
  ['order-made', 'オーダーメイド｜K18 ジュエリーのご注文', P(`
NANATSUGAWA では、S7 コレクションをベースにしたセミオーダーと、お客様のご希望から一点をつくるフルオーダーを承っております。すべて 18K ゴールド（イエロー／ホワイト／ローズ）でお作りします。`) +
    '<h3>オーダーの種類</h3><table class="nana-spec"><tr><th>セミオーダー</th><td>S7 コレクションのデザインをベースに、地金の色・ダイヤモンドの有無・サイズ・幅などをお選びいただけます。</td></tr><tr><th>フルオーダー</th><td>婚約・結婚・記念日など、お客様の想いやご希望のデザインから一点をおつくりします。お手持ちの石のお持ち込みもご相談ください。</td></tr><tr><th>刻印</th><td>リング内側に日付・イニシャルなどの刻印を承ります。</td></tr></table>' +
    '<h3>ご注文の流れ</h3><ol><li>お問い合わせフォームからご相談内容をお送りください。</li><li>デザイン・地金・石のご提案とお見積りをご案内します。</li><li>ご注文確定後、制作に入ります。</li><li>仕上がりを検品し、お届けします。</li></ol>' +
    '<h3>価格の目安</h3><p>S7 コレクションの販売価格（税込）を基準に、地金の重さ・石の大きさによってお見積りします。地金相場により価格が変動する場合があります。</p>' +
    '<p><a href="/pages/contact">ご相談・お見積りはこちら →</a></p>'],
  ['company', '会社概要', SPEC([['ブランド', 'NANATSUGAWA'], ['運営会社', 'アネット株式会社（ANET CO., LTD.）'], ['設立', '2005年'], ['所在地', '〒739-0025 広島県東広島市西条中央2丁目1-14'], ['電話', '082-430-8758'], ['FAX', '082-430-8757'], ['法人番号', '2240001023528'], ['適格請求書発行事業者登録番号', 'T2240001023528']])],
];
// アプリに write_online_store_pages が無いので、ページ本文は out/pages.json に書き出し、Shopify 連携（MCP）側で作る
fs.writeFileSync(path.join(OUT, 'pages.json'), JSON.stringify(PAGES.map(([handle, title, body]) => ({ handle, title, body, isPublished: true })), null, 1));
if (process.argv.includes('--pages')) for (const [handle, title, body] of PAGES) {
  if (st['page:' + handle]) continue;
  const r = await gql(`mutation($p:PageCreateInput!){ pageCreate(page:$p){ page{ id } userErrors{ message } } }`, { p: { handle, title, body, isPublished: true } });
  st['page:' + handle] = ue(r.pageCreate, 'page ' + handle).page.id; save(); console.log('page', handle);
}

// 5) テーマ複製
if (!st.theme && process.argv.includes('--theme')) {
  const src = 'gid://shopify/OnlineStoreTheme/189891543350'; // Rise - ANET v7
  const r = await gql(`mutation($id:ID!,$n:String){ themeDuplicate(id:$id, name:$n){ newTheme{ id name } userErrors{ message } } }`, { id: src, n: 'NANATSUGAWA v1' });
  st.theme = ue(r.themeDuplicate, 'themeDuplicate').newTheme.id; save(); console.log('theme', st.theme);
}
console.log(JSON.stringify(st, null, 1));
