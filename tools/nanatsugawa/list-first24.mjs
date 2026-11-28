/** NANATSUGAWA 第1弾 24 型を Shopify に出す（2026-11-29 用户「先把现有的上架好」）。
 *   node tools/nanatsugawa/list-first24.mjs            … 作成（state.json に ID、二重作成しない）
 *   node tools/nanatsugawa/list-first24.mjs --dry      … 価格と本文だけ表示
 * 画像: nanatukawa/originals/NN.png（1024px、Gemini 原寸）。無ければ design-samples/NN.png（プレビュー）。
 * 価格は工房見積前の「仮価格」= 推定 K18 重量×¥25,000 ＋ ダイヤ（0.2ct 以上 ¥600,000/ct、未満 ¥200,000/ct）＋ 工賃 ¥30,000、千円単位切上げ。
 * タグ provisional-price を付ける。正式価格が出たら variants の価格を更新する。
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const DRY = process.argv.includes('--dry');
const env = Object.fromEntries(fs.readFileSync(path.join(ROOT, '.env'), 'utf8').split(/\r?\n/).map((l) => l.match(/^([A-Z0-9_]+)=(.*)$/)).filter(Boolean).map((m) => [m[1], m[2].replace(/^"|"$/g, '')]));
const SHOP = env.SHOPIFY_STORE_DOMAIN;
const SF = path.join(ROOT, 'tools/nanatsugawa/out/state.json');
const st = JSON.parse(fs.readFileSync(SF, 'utf8'));
const save = () => fs.writeFileSync(SF, JSON.stringify(st, null, 1));
let tok; async function token() { if (tok) return tok; const r = await fetch(`https://${SHOP}/admin/oauth/access_token`, { method: 'POST', headers: { 'content-type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ grant_type: 'client_credentials', client_id: env.SHOPIFY_CLIENT_ID, client_secret: env.SHOPIFY_CLIENT_SECRET }) }); if (!r.ok) throw new Error(`shopify token ${r.status}`); tok = (await r.json()).access_token; return tok; }
async function gql(query, variables = {}) { const r = await fetch(`https://${SHOP}/admin/api/${env.SHOPIFY_API_VERSION || '2026-10'}/graphql.json`, { method: 'POST', headers: { 'content-type': 'application/json', 'X-Shopify-Access-Token': await token() }, body: JSON.stringify({ query, variables }) }); const j = await r.json(); if (j.errors) throw new Error(JSON.stringify(j.errors).slice(0, 400)); return j.data; }
const ue = (x, what) => { const e = x.userErrors || x.mediaUserErrors || []; if (e.length) throw new Error(what + ' ' + JSON.stringify(e)); return x; };

async function staged(file, name) {
  const buf = fs.readFileSync(file);
  const su = await gql(`mutation($i:[StagedUploadInput!]!){ stagedUploadsCreate(input:$i){ stagedTargets{ url resourceUrl parameters{name value} } userErrors{message} } }`, { i: [{ filename: name, mimeType: 'image/png', resource: 'IMAGE', fileSize: String(buf.length), httpMethod: 'POST' }] });
  const t = ue(su.stagedUploadsCreate, 'staged').stagedTargets[0]; const fd = new FormData(); for (const q of t.parameters) fd.append(q.name, q.value); fd.append('file', new Blob([buf], { type: 'image/png' }), name);
  const up = await fetch(t.url, { method: 'POST', body: fd }); if (!up.ok) throw new Error('staged upload ' + up.status);
  return t.resourceUrl;
}

// [id, handle, 日本語名, 説明文, 仕様（形・仕上げ）]
const COPY = {
  '01': ['nanatsugawa-pendant', '七川（ななつがわ）ペンダント', 'ブランドの象徴「7」と川の流れをひとつの曲線に。上半分は手打ちの槌目、下半分は鏡面に仕上げ、流れの先にダイヤモンドを一粒。', '槌目×鏡面／ダイヤモンド 1 石'],
  '24': ['seven-stream-pendant', '七粒の流れ ペンダント', '七つのダイヤモンドが、ゆるやかに蛇行する川のように連なるペンダント。幸運の「7」を、光の流れで身につけて。', 'ダイヤモンド 7 石'],
  '28': ['moon-river-pendant', '月と川 ペンダント', '細い三日月の下に、ひとすじの流れ。夜の川面に映る月を、最小限の線で描きました。', '鏡面仕上げ'],
  '48': ['river-curve-bar-necklace', '川のカーブバー ネックレス', '鎖骨のラインに沿ってゆるやかに流れる、細長いバー。重ね付けにも、一本でも。', '鏡面仕上げ'],
  '81': ['river-diamond-line-necklace', '川のダイヤライン ネックレス', '胸元でゆるやかなカーブを描くダイヤモンドのライン。粒の大きさを少しずつ変え、川の流れのような光のグラデーションに。', 'ダイヤモンド 11 石（グラデーション）'],
  '82': ['seven-diamonds-necklace', '七つのダイヤ ネックレス', '覆輪留めのダイヤモンド七粒を等間隔に。節目の贈りものにふさわしい、静かな華やかさ。', '覆輪留めダイヤモンド 7 石'],
  '11': ['asanoha-pendant', '麻の葉 ペンダント', '健やかな成長を願う日本の文様「麻の葉」を透かし彫りに。中心にダイヤモンドを一粒。', '透かし彫り／ダイヤモンド 1 石'],
  '13': ['ginkgo-pendant', '銀杏 ペンダント', '長寿の木・銀杏の葉を、石目（いしめ）のマットな質感と繊細な葉脈の彫りで。', '石目仕上げ・彫り'],
  '14': ['crescent-pendant', '三日月 ペンダント', 'これから満ちていく月。細い三日月の内側に、小さなダイヤモンドを添えて。', '鏡面／ダイヤモンド 1 石'],
  '15': ['mizuhiki-pendant', '水引 ペンダント', 'ご縁を結ぶ「あわじ結び」を、丸線のゴールドで編み上げました。', '丸線・鏡面'],
  '16': ['kintsugi-disc-pendant', '金継ぎ ディスクペンダント', 'マットな円盤を横切る一本の光。金継ぎの美意識から生まれた、ダイヤモンドのライン。', 'マット×鏡面／メレダイヤ'],
  '21': ['ume-pendant', '梅 ペンダント', '寒さの中で最初に咲く梅の花。槌目の花びらの中心にダイヤモンド。', '槌目／ダイヤモンド 1 石'],
  '23': ['orizuru-pendant', '折鶴 ペンダント', '願いを込めて折る鶴を、シャープな面で。光を受けるたびに表情が変わります。', '多面カット・鏡面'],
  '26': ['enso-pendant', '円相 ペンダント', '禅の「円相」を、筆のはらいのような強弱のある槌目のリングで。', '槌目仕上げ'],
  '31': ['sakura-drop-pendant', '桜しずく ペンダント', '桜の花びら一枚に、朝露のようなダイヤモンドを一粒。', '石目／ダイヤモンド 1 石'],
  '19': ['drop-frame-pendant', 'しずくフレーム ペンダント', 'しずく形のフレームの中に、ダイヤモンドが浮かぶように揺れます。', 'ダイヤモンド 1 石'],
  '43': ['tsuchime-solitaire-pendant', '槌目ソリティア ペンダント', '手打ちの槌目で囲んだ一粒のダイヤモンド。婚約・記念日の贈りものに。', '槌目覆輪／ダイヤモンド 1 石'],
  '44': ['drop-diamond-pendant', '水滴ダイヤ ペンダント', 'ペアシェイプのダイヤモンドを、細い槌目の枠で。一滴の水のような輝き。', '槌目枠／ペアシェイプダイヤモンド'],
  '61': ['drop-2way-long-necklace', 'しずく 2WAY ロングネックレス', 'ロングチェーンに鏡面のしずく。トップを外してチェーンだけでも着けられる 2WAY。', '鏡面／トップ取り外し可'],
  '66': ['crescent-lariat', '三日月 ラリエット', '片端に三日月、もう片端にダイヤモンド。長さを自由に調整できるラリエット。', '長さ調整可／ダイヤモンド 1 石'],
  '67': ['diamond-station-long-necklace', 'ダイヤステーション ロングネックレス', '細いチェーンに七つのダイヤモンドを等間隔に。二連にしても。', 'ダイヤモンド 7 石'],
  '57': ['mizuhiki-choker', '水引 チョーカー', '首元にあわじ結びを。細いチェーンと結びのボリュームの対比が上品です。', '丸線・鏡面'],
  '72': ['sakura-petals-short-necklace', '桜の花びら ショートネックレス', '五枚の桜の花びらが、首元にひらひらと散るショートネックレス。', '石目・鏡面'],
  '79': ['seigaiha-oval-medal', '青海波 オーバルメダル', '穏やかな波がどこまでも続く吉祥文様「青海波」を、楕円のメダルに。', 'レリーフ'],
};

const items = JSON.parse(fs.readFileSync(path.join(ROOT, 'docs/nanatsugawa/first24.json'), 'utf8'));
const ct = (arr) => arr.reduce((s, x) => {
  const n = Number((x.match(/×約?(\d+)/) || [0, 1])[1]);
  const r = x.match(/([\d.]+)〜([\d.]+)ct/); const one = r ? (Number(r[1]) + Number(r[2])) / 2 : Number((x.match(/([\d.]+)ct/) || [0, 0])[1]);
  return s + one * n * (one >= 0.2 ? 600000 : 200000);
}, 0);
const PENDANT_ONLY = new Set(['01', '24', '28', '11', '13', '14', '15', '16', '21', '23', '26', '31', '19', '43', '44', '79']);
const SPEC = (rows) => '<table class="nana-spec">' + rows.map(([k, v]) => `<tr><th>${k}</th><td>${v}</td></tr>`).join('') + '</table>';
const NOTE = '<p><small>※ 受注生産です。ご注文後、工房にて仕様を確認のうえ、お届け日をご連絡いたします（目安 4〜6 週間）。<br>※ 画像はデザインイメージです。実際の寸法・重量は仕上がりにより多少異なります。<br>※ 地金相場の変動により価格を改定する場合があります。</small></p>';
const METAL = ['K18 イエローゴールド', 'K18 ホワイトゴールド', 'K18 ローズゴールド'];
const CATJ = { necklace: 'ネックレス', 'diamond-line': 'ネックレス', long: 'ロングネックレス', choker: 'チョーカー', short: 'ショートネックレス', medal: 'ペンダント' };

st.first24 = st.first24 || {};
for (const it of items) {
  const [id, cat, , , size, g, dia] = it; const [handle, title, lead, finish] = COPY[id];
  const grams = Number(g) + (PENDANT_ONLY.has(id) ? 1.5 : 0);
  const price = Math.ceil((grams * 25000 + ct(dia) + 30000) / 1000) * 1000;
  const html = `<p>${lead}</p>` + SPEC([['素材', 'K18（イエロー／ホワイト／ローズ）'], ['仕上げ', finish], ['石', dia.length ? '天然ダイヤモンド' : 'なし'], ['トップサイズ目安', `約${size}mm`], ['チェーン', PENDANT_ONLY.has(id) ? 'K18 あずきチェーン 40cm＋アジャスター 5cm' : '本体に含む'], ['シリーズ', 'NANATSUGAWA 第1弾']]) + NOTE;
  if (DRY) { console.log(id, title, '¥' + price.toLocaleString(), `${grams}g`); continue; }
  if (st.first24[id]) { console.log('skip', id); continue; }
  const orig = path.join(ROOT, 'nanatukawa/originals', id + '.png');
  const file = fs.existsSync(orig) ? orig : path.join(ROOT, 'nanatukawa/design-samples', id + '.png');
  const src = await staged(file, `nanatsugawa-${handle}.png`);
  const options = [{ name: '素材', values: METAL.map((name) => ({ name })) }];
  const variants = METAL.map((m) => ({ price: String(price), taxable: true, inventoryPolicy: 'CONTINUE', inventoryItem: { tracked: false, requiresShipping: true }, optionValues: [{ optionName: '素材', name: m }] }));
  const r = await gql(`mutation($p:ProductSetInput!){ productSet(synchronous:true, input:$p){ product{ id handle } userErrors{ field message } } }`, { p: {
    title, handle, status: 'ACTIVE', vendor: 'NANATSUGAWA', productType: CATJ[cat], tags: ['nanatsugawa', 'nanatsugawa-necklace', 'first24', 'provisional-price'],
    descriptionHtml: html, productOptions: options, variants, files: [{ originalSource: src, contentType: 'IMAGE', alt: `NANATSUGAWA ${title} K18` }],
    seo: { title: `${title}｜K18 ゴールド｜NANATSUGAWA`, description: lead.slice(0, 140) } } });
  st.first24[id] = ue(r.productSet, 'productSet ' + handle).product.id; save(); console.log('product', id, handle, price);
}
