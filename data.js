/* ============================================================
   data.js — 旅行のデータ（★直すのは基本このファイルだけ）
   ------------------------------------------------------------
   ・日程、施設、確認事項はすべてここにあります
   ・文字は '…' の中だけを書き換えてください
   ・確認できていないことは todo（要確認）に書きます
   ・予約番号、氏名、電話番号などの個人情報は書かないでください
     （公開したファイルは誰でも読めます）
   ・直したら sw.js の CACHE_NAME の数字を1つ上げます
   ============================================================ */

const CHECKED = '2026年12月28日';   // 情報を確認した日

const TRIP = {
  title: '瀬戸内ぐるっとドライブ旅',
  places: '広島・宮島・しまなみ海道・道後温泉・淡路島',
  start: '2027-01-25', end: '2027-01-28', startTime: '07:00',
  label: '2027年1月25日（月）〜28日（木）',
  nights: '3泊4日・車で移動・岐阜市発着',
  about: '広島の歴史に触れ、宮島をゆっくり散策し、しまなみ海道の景色と道後温泉を楽しむドライブ旅行。最終日は讃岐うどんと淡路島へ。',
  distance: '総走行距離は原案で約1,200km超。実際の経路で要確認。'
};

/* ---- 参照元（確認できた情報の出どころ） ---- */
const SOURCES = {
  ropeway: { name: '宮島ロープウエー 公式', url: 'https://miyajima-ropeway.info/' },
  dqRest:  { name: 'ニジゲンノモリ 公式「2027年冬季メンテナンスに伴う休業日」', url: 'https://nijigennomori.com/2026/11/29/news-228/' },
  dqPrice: { name: 'ニジゲンノモリ 公式「料金＆営業案内」', url: 'https://nijigennomori.com/price/' },
  dqTime:  { name: 'ニジゲンノモリ 公式ブログ（メインだけでも約2時間半）', url: 'https://nijigennomori.com/2026/01/18/dqisland-949/' },
  hakuro:  { name: '道後hakuro 公式「よくあるご質問」', url: 'https://www.dogohakuro.jp/faq/' },
  wakura:  { name: 'グランヴィリオホテル宮島 和蔵 公式「アクセス」', url: 'https://www.grandvrio-hotelresort.com/miyajima/access/' },
  baka:    { name: '四国みち（香川県観光協会の掲載情報をもとにした記事）', url: 'https://shikokumichi.jp/takamatsu-morning-udon/' },
  etc:     { name: 'NEXCO西日本 公式X（深夜割引の変更日）', url: 'https://x.com/w_nexco_news/status/2130123942442766843' }
};

/* ---- 最初に知っておくこと（ホームに出ます） level: stop=変更が必要 / check=要確認 ---- */
const ALERTS = [
  { level: 'stop', title: '宮島ロープウエーは運休', text: '2027年1月18日〜3月1日は定期点検で全線運休。1月26日は乗れません。', src: 'ropeway', day: 2 },
  { level: 'check', title: '道後hakuroの駐車場は車幅1.7mまで', text: '車検証で車幅を確認してください。予約はできず先着順です。', src: 'hakuro', day: 3 },
  { level: 'check', title: 'ドラクエの冬季休業は2月1日〜5日', text: '1月28日は休業期間に入っていません。ただし当日の営業そのものは未確認です。', src: 'dqRest', day: 4 }
];

/* ---- 日別の旅程 ----
   type … 予定 / 候補 / 任意 / 要確認 / 運休
   img … イメージ図の名前（scenes.js） / catchup … 遅れたときの戻し方
   from・to … Googleマップの経路（出発地と目的地） mode … driving または walking
   park … 駐車場として案内するスポットのid
   note … 時間などが厳しいときの短い注意
   choose … 'udon'（1店を選ぶ） / 'islands'（立ち寄り先を選ぶ）            */
const DAYS = [
  { catchup: '平和記念公園の滞在を短くすると戻せます。夕食の時間が決まっていれば、ホテルへ早めに連絡を。',
    n: 1, date: '2027-01-25', md: '1/25', wd: '月', color: 'orange',
    title: '岐阜 → 広島平和記念公園 → 宮島口', hotel: 'wakura',
    feasibility: '移動だけで半日以上かかる日です。到着が遅れたら公園の滞在を短くします。',
    items: [
      { id: 'd1a', img: 'drive', time: '07:00', type: '予定', title: '岐阜市を出発', move: '車 約6時間半〜7時間（休憩込み・仮）',
        text: '名神高速・山陽自動車道などで広島へ。途中のSA・PAで休憩します。',
        from: '岐阜市', to: '広島平和記念公園', mode: 'driving' },
      { id: 'd1b', time: '14:00', type: '要確認', title: '広島平和記念公園', stay: '滞在 約2時間', spot: 'peace', park: 'peacePark',
        text: '原爆ドーム、平和記念資料館、慰霊碑などを巡ります。',
        note: '資料館の閉館時刻と駐車場所は事前に確認。' },
      { id: 'd1c', time: '16:15', type: '予定', title: 'ホテルへ移動', move: '車 約40分（道路状況で変動）',
        text: '夕方の市街地を通るため、余裕を見ておきます。',
        from: '広島平和記念公園', to: 'グランヴィリオホテル宮島 和蔵', mode: 'driving' },
      { id: 'd1d', time: '17:00', type: '予定', title: 'グランヴィリオホテル宮島 和蔵', stay: 'チェックイン予定', spot: 'wakura', park: 'wakuraPark',
        text: '天然温泉や館内でゆっくり。今日から2泊します。' }
    ],
    alts: [] },

  { catchup: '島内散策の時間で調整できます。帰りのフェリーと送迎の時刻を先に確認。',
    n: 2, date: '2027-01-26', md: '1/26', wd: '火', color: 'orange',
    title: '厳島神社・宮島を満喫', hotel: 'wakura',
    feasibility: 'ホテルから神社まで、徒歩・待ち時間・フェリーで40〜50分ほどかかる見込み（概算）。9:30着は厳しめです。',
    items: [
      { id: 'd2a', img: 'ferry', time: '09:00', type: '要確認', title: '宮島へ出発', move: '徒歩または送迎バス＋フェリー約10分',
        text: '車はホテルに置いていきます。JR宮島口駅までは徒歩約12分、無料の送迎バスで約5分です。',
        note: '連泊中の日中駐車、送迎とフェリーの時刻を確認。', park: 'wakuraPark',
        from: 'グランヴィリオホテル宮島 和蔵', to: '宮島口桟橋', mode: 'walking' },
      { id: 'd2b', time: '09:30', type: '予定', title: '厳島神社・表参道商店街', stay: '午前中いっぱい', spot: 'itsukushima',
        text: '参拝と島内散策。焼き牡蠣や揚げもみじの食べ歩きも。潮位で景色が変わります。',
        note: '9時出発なら、到着は9:45〜10:00頃の見込み。' },
      { id: 'd2c', time: '13:00', type: '運休', title: '弥山方面へ（ロープウエー）', stay: '原案では任意', spot: 'ropeway',
        text: '原案はロープウエー利用でしたが、この日は全線運休です。原案の「運休時は島内散策やカフェに変更」を使います。',
        note: '徒歩での登山は往復に数時間かかり、冬の山道です。気軽な代わりにはなりません。' },
      { id: 'd2d', time: '17:00', type: '予定', title: 'ホテルへ帰着', stay: '温泉・夕食', spot: 'wakura',
        text: 'フェリーと送迎の時間に余裕を持って戻ります。',
        from: '宮島口桟橋', to: 'グランヴィリオホテル宮島 和蔵', mode: 'walking' }
    ],
    alts: ['出発を8:30に早めると、9:30頃の神社到着に近づきます。', '13:00以降は島内散策とカフェにあて、早めにホテルへ戻って温泉を長く楽しむ。'] },

  { catchup: '島の立ち寄りを1か所減らすのが一番効きます。hakuroへは23時までの到着が必要です。',
    n: 3, date: '2027-01-27', md: '1/27', wd: '水', color: 'aqua',
    title: 'しまなみ海道 → 道後温泉', hotel: 'hakuro',
    feasibility: '運転だけで約4時間（概算）。3か所すべて回ると16時に着かない見込みです。1〜2か所にしぼります。',
    items: [
      { id: 'd3a', img: 'bridge', time: '09:00', type: '予定', title: 'ホテルを出発', move: '車 約2時間で生口島（概算）',
        text: '山陽自動車道で尾道方面へ。しまなみ海道で四国に渡ります。',
        from: 'グランヴィリオホテル宮島 和蔵', to: '生口島 瀬戸田', mode: 'driving' },
      { id: 'd3b', time: '11:00', timeLabel: '11:00頃〜', type: '候補', title: '島々で寄り道・ランチ', choose: 'islands',
        text: '時間と天候に合わせて選びます。すべて回る前提ではありません。' },
      { id: 'd3c', time: '16:00', type: '要確認', title: '道後hakuro', stay: 'チェックイン目標', spot: 'hakuro', park: 'hakuroPark',
        text: 'ホテル到着を優先し、遅れそうなら立ち寄り先を減らします。',
        note: '駐車は先着順。満車なら近くの有料駐車場（自己負担）。' },
      { id: 'd3d', time: '17:00', type: '要確認', title: '道後温泉街を散策', stay: '外湯・食べ歩き・夕食', spot: 'dogo',
        text: '道後温泉本館や道後ハイカラ通りへ。ホテルに夕食はないので、夕食は外でとります。',
        note: '入浴施設の営業時間と受付方法を確認。',
        from: '道後hakuro', to: '道後温泉本館', mode: 'walking' }
    ],
    alts: ['立ち寄りを1か所＋ランチにして、15時台の到着を目指す。', '亀老山は天候が良いときだけ寄る。'] },

  { catchup: 'ドラクエをメインクエストだけにすると、出発を早められます。帰りの運転で取り戻そうとしないでください。',
    n: 4, date: '2027-01-28', md: '1/28', wd: '木', color: 'green',
    title: '讃岐うどん → 淡路島 → 岐阜', hotel: null,
    feasibility: '運転が合計6時間半〜7時間（概算）と最も長い日です。休憩が削られやすく、帰着は21時より遅れる可能性があります。',
    items: [
      { id: 'd4a', time: '08:30', type: '予定', title: '道後温泉を出発', move: '車 約2時間（休憩・道路状況で変動）',
        text: '松山自動車道・高松自動車道などで香川へ。',
        from: '道後hakuro', to: '@udon', mode: 'driving' },
      { id: 'd4b', time: '10:45', type: '候補', title: '讃岐うどん', choose: 'udon',
        text: '3つの候補から1店を選びます。選んだ店がこの旅程と経路に反映されます。' },
      { id: 'd4c', img: 'naruto', time: '12:00', type: '予定', title: '香川を出発', move: '車 約1時間半（選ぶ店で変動）',
        text: '大鳴門橋を渡って淡路島へ。高松市内の店からは1時間半を超えることがあります。',
        from: '@udon', to: '兵庫県立淡路島公園 F駐車場', mode: 'driving' },
      { id: 'd4d', time: '13:30', type: '要確認', title: 'ニジゲンノモリ', stay: 'ドラゴンクエスト アイランド', spot: 'dq', park: 'dqPark',
        text: 'メインクエストは約2時間〜2時間半、サブクエストを含むと約3時間〜3時間半の仮目安。余裕があればルイーダの酒場やグッズ売場へ。',
        note: 'サブクエストまで遊ぶと、17:30出発に余裕がありません。' },
      { id: 'd4e', img: 'akashi', time: '17:30', type: '予定', title: '淡路島を出発', move: '車 約3時間半（休憩込み・仮）',
        text: '明石海峡大橋を渡って岐阜へ。阪神間は夕方の時間帯と重なります。',
        from: '兵庫県立淡路島公園 F駐車場', to: '岐阜市', mode: 'driving' },
      { id: 'd4f', img: 'home', time: '21:00', timeLabel: '21:00頃', type: '予定', title: '岐阜市に帰着目標', stay: '無理をしない',
        text: '遅れても急がず、眠くなったら休憩します。' }
    ],
    alts: ['ドラゴンクエスト アイランドはメインクエストだけにして、16:30頃に出発する。', 'うどんを津田の松原SAで済ませ、高松市内への寄り道をなくす。', '休業や悪天候なら淡路島では休憩だけにして、早めに帰る。'] }
];

/* ---- 3日目の立ち寄り候補 min=寄った場合に増える時間の概算（分・滞在＋寄り道） ---- */
const ISLANDS = [
  { id: 'setoda',  name: '生口島・瀬戸田', text: '耕三寺・未来心の丘。瀬戸田レモンのグルメやスイーツ。', min: 110, spot: 'kosanji' },
  { id: 'omi',     name: '大三島', text: '大山祇神社。道の駅「多々羅しまなみ公園」で休憩・ランチ。', min: 100, spot: 'oyamazumi' },
  { id: 'oshima',  name: '大島', text: '亀老山展望公園。天候が良ければ来島海峡大橋の景色。', min: 50, spot: 'kirosan' }
];
const ISLAND_BASE = { start: '09:00', driveMin: 240, restMin: 30, goal: '16:00' };

/* ---- 4日目のうどん候補 ---- */
const UDON = [
  { id: 'baka',   name: '手打十段 うどんバカ一代', text: '名物の釜バターうどんが候補。高松市内。', spot: 'baka' },
  { id: 'yamada', name: 'うどん本陣 山田家 本店', text: '屋敷の雰囲気も楽しめる食事候補。', spot: 'yamada' },
  { id: 'tsuda',  name: '津田の松原SA（上り）', text: '高速道路を降りずに食事を済ませたい場合。', spot: 'tsuda' }
];

/* ---- スポット ----
   kind … 観光 / 宿泊 / 食事 / 駐車場
   map  … Googleマップで検索する言葉（座標は使いません）
   site … 確認できた公式サイトだけを書く。無ければ書かない（検索ボタンになります）
   ok   … 確認できたこと [文, 参照元] ／ todo … まだ確認できていないこと        */
const SPOTS = {
  peace: { img: 'dome', name: '広島平和記念公園', kind: '観光', day: 1, map: '広島平和記念公園', find: '広島平和記念資料館 開館時間 公式', park: 'peacePark',
    ok: [], todo: ['資料館の開館時間・最終入館・入館方法', '1月25日の開館は未確認'] },
  peacePark: { name: '平和記念公園 周辺の駐車場', kind: '駐車場', day: 1, map: '平和記念公園 広島 駐車場', search: true,
    ok: [], todo: ['利用する駐車場は未定。地図で周辺を検索します'] },
  wakura: { img: 'onsen', name: 'グランヴィリオホテル宮島 和蔵', kind: '宿泊', day: 1, map: 'グランヴィリオホテル宮島 和蔵', site: 'https://www.grandvrio-hotelresort.com/miyajima/access/', park: 'wakuraPark',
    ok: [['JR宮島口駅から徒歩約12分', 'wakura'], ['JR宮島口駅との無料送迎バス 約5分。予約不可・先着順', 'wakura']], todo: ['1月26日の送迎時刻', '夕食の有無と時間'] },
  wakuraPark: { name: '和蔵の駐車場', kind: '駐車場', day: 1, map: 'グランヴィリオホテル宮島 和蔵', 
    ok: [['無料・先着順。普通車171台（平面53・立体118）', 'wakura']], todo: ['連泊中、宮島へ行く間も置けるか', '立体駐車場の車両サイズ制限'] },
  itsukushima: { img: 'torii', name: '厳島神社・表参道商店街', kind: '観光', day: 2, map: '厳島神社', find: '厳島神社 拝観時間 公式',
    ok: [], todo: ['1月26日の拝観時間', '当日の潮位'] },
  ropeway: { img: 'ropeway', name: '宮島ロープウエー', kind: '観光', day: 2, map: '宮島ロープウエー 紅葉谷駅', site: 'https://miyajima-ropeway.info/', closed: '1月26日は運休',
    ok: [['2027年1月18日〜3月1日は定期点検で全線運休', 'ropeway']], todo: [] },
  kosanji: { img: 'lemon', name: '耕三寺・未来心の丘', kind: '観光', day: 3, map: '耕三寺博物館', find: '耕三寺博物館 公式 営業時間 駐車場',
    ok: [], todo: ['1月27日の営業と受付終了時刻', '駐車場所'] },
  oyamazumi: { img: 'shrine', name: '大山祇神社', kind: '観光', day: 3, map: '大山祇神社 大三島', find: '大山祇神社 大三島 公式 駐車場',
    ok: [], todo: ['拝観時間と駐車場所'] },
  tatara: { img: 'bridge', name: '道の駅 多々羅しまなみ公園', kind: '食事', day: 3, map: '道の駅 多々羅しまなみ公園', find: '道の駅 多々羅しまなみ公園 公式 営業時間',
    ok: [], todo: ['1月27日のレストラン営業'] },
  kirosan: { img: 'deck', name: '亀老山展望公園', kind: '観光', day: 3, map: '亀老山展望公園', find: '亀老山展望公園 公式 駐車場',
    ok: [], todo: ['冬の道路状況と駐車場所'] },
  hakuro: { img: 'inn', name: '道後hakuro', kind: '宿泊', day: 3, map: '道後hakuro 松山市道後鷺谷町3-1', site: 'https://www.dogohakuro.jp/', park: 'hakuroPark',
    ok: [['松山市道後鷺谷町3-1', 'hakuro'], ['チェックイン15時〜。23時までに来館', 'hakuro']], todo: ['予約内容'] },
  hakuroPark: { name: '道後hakuroの駐車場', kind: '駐車場', day: 3, map: '道後hakuro 松山市道後鷺谷町3-1',
    ok: [['1泊700円（税別）・平面 約40台・予約不可の先着順', 'hakuro'], ['車長5m・車幅1.7m・車高2m以下', 'hakuro'], ['満車なら近隣コインパーキング（全額自己負担）', 'hakuro']], todo: ['自分の車が車幅1.7m以下か'] },
  dogo: { img: 'dogo', name: '道後温泉本館・ハイカラ通り', kind: '観光', day: 3, map: '道後温泉本館', find: '道後温泉本館 公式 営業時間',
    ok: [], todo: ['1月27日の営業時間・受付方法・料金'] },
  baka: { img: 'udon', name: '手打十段 うどんバカ一代', kind: '食事', day: 4, map: '手打十段 うどんバカ一代', find: '手打十段 うどんバカ一代 公式 営業時間',
    ok: [['掲載情報では6:00〜18:00、休みは元日、駐車場45台', 'baka']], todo: ['1月28日（木）の営業は未確認', '支払い方法'] },
  yamada: { img: 'yashiki', name: 'うどん本陣 山田家 本店', kind: '食事', day: 4, map: 'うどん本陣 山田家 讃岐本店', site: 'https://yamada-ya.com/honten.html',
    ok: [], todo: ['1月28日（木）の営業・開店時刻', '駐車場・支払い方法'] },
  tsuda: { img: 'matsu', name: '津田の松原SA（上り）', kind: '食事', day: 4, map: '津田の松原サービスエリア 上り', find: '津田の松原サービスエリア 上り 営業時間 NEXCO西日本',
    ok: [], todo: ['1月28日（木）の店舗営業'] },
  dq: { img: 'castle', name: 'ニジゲンノモリ ドラゴンクエスト アイランド', kind: '観光', day: 4, map: 'ニジゲンノモリ', site: 'https://nijigennomori.com/dragonquestisland/', park: 'dqPark',
    ok: [['冬季休業は2027年2月1日〜5日。1月28日は期間外', 'dqRest'], ['通常は10時開始・最終入場18時。サブクエストは最終入場の30分前まで', 'dqPrice'], ['大人料金はライト3,400〜4,500円、ゴールド（サブクエスト付き）5,400〜6,500円。時期で変動', 'dqPrice'], ['メインクエストだけで約2時間半という公式ブログの案内あり', 'dqTime']],
    todo: ['1月28日の営業は未確認（公式の当日案内で確認）', '当日のチケット価格と購入方法'] },
  dqPark: { name: '淡路島公園 F駐車場', kind: '駐車場', day: 4, map: '兵庫県立淡路島公園 F駐車場',
    ok: [['ドラゴンクエスト アイランドの最寄り駐車場・無料', 'dqPrice']], todo: ['駐車場から入口までの徒歩時間'] }
};

/* ---- 宿泊 ---- */
const HOTELS = [
  { spot: 'wakura', dates: '1月25日（月）から2泊', nights: '1/25・1/26', day: 1,
    rows: [['チェックイン予定', '1月25日 17:00'], ['チェックアウト', '1月27日 9:00出発予定（ホテルの時刻は未確認）'], ['駐車場', '無料・先着順・普通車171台'], ['食事', '夕食・朝食とも未確認'], ['宮島口へ', '駅まで徒歩約12分／無料送迎 約5分']] },
  { spot: 'hakuro', dates: '1月27日（水）から1泊', nights: '1/27', day: 3,
    rows: [['チェックイン予定', '1月27日 16:00（15時から可）'], ['チェックアウト', '翌朝10時まで（8:30出発予定）'], ['駐車場', '1泊700円（税別）・約40台・予約不可'], ['車両サイズ', '車長5m・車幅1.7m・車高2m以下'], ['食事', '夕食なし。朝食は有料で6:40〜9:15（入店9:00まで）']] }
];

/* ---- チェックリスト（idは変えないこと。変えるとチェックが外れます） ---- */
const CHECKS = [
  { group: '営業・予約の確認', items: [
    { id: 'c1', text: 'ホテル2か所の予約内容・食事条件', go: 'stay' },
    { id: 'c2', text: '車検証で車幅を確認（道後hakuroは1.7m以下）', spot: 'hakuroPark' },
    { id: 'c3', text: '和蔵の連泊中の駐車・車両サイズ', spot: 'wakuraPark' },
    { id: 'c4', text: '宮島のフェリー・ホテル送迎の時刻', spot: 'wakura' },
    { id: 'c5', text: '厳島神社・平和記念資料館などの営業情報', spot: 'peace' },
    { id: 'c6', text: '宮島ロープウエー運休中の過ごし方を決める', spot: 'ropeway' },
    { id: 'c7', text: 'ニジゲンノモリの営業日・チケット', spot: 'dq' },
    { id: 'c8', text: 'うどん店を選び、木曜日の営業を確認', spot: 'yamada' },
    { id: 'c9', text: '高速道路の割引・料金を公式で確認', url: 'https://www.w-nexco.co.jp/etc/' } ] },
  { group: '車の準備', items: [
    { id: 'v1', text: '冬用タイヤ・車両点検' }, { id: 'v2', text: '高速道路の積雪・通行規制' },
    { id: 'v3', text: 'ETCカード' }, { id: 'v4', text: '燃料残量' } ] },
  { group: '持ち物', items: [
    { id: 'p1', text: '防寒着' }, { id: 'p2', text: '歩きやすい靴' }, { id: 'p3', text: '雨具' },
    { id: 'p4', text: '充電器・モバイルバッテリー' }, { id: 'p5', text: '予約確認画面やチケットの保存' } ] }
];

/* ---- 高速料金の考え方 ---- */
const TOLL = [
  '全日程が平日のため、休日割引は予算に入れません。',
  '深夜割引は2027年2月4日0時から新しい方式に変わります。旅行はその前なので、変更前の制度の期間です。',
  '割引率・時間帯・料金は確定表示していません。出発前に公式で確認してください。'
];
