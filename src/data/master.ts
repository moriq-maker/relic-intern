/**
 * マスターデータ (千葉県いすみ市モデル)
 * ※ すべてデモ用サンプルです。実在の運行状況・料金・施設情報とは異なります。
 */
import type { Area, Driver, Operator, Place, Tourist } from '@/types'
import credits from './photoCredits.json'

/** 写真があるIDだけ /public/photos/<id>.jpg を返す。出典は photoCredits.json */
/** 写真表示の切替。false の間はイラスト(SceneImage)を表示する。写真ファイルは public/photos に残してある */
export const USE_PHOTOS = false
/** ユーザーから提供された写真がある場所。USE_PHOTOS に関係なく常に写真を表示する */
const OWN_PHOTO_IDS = new Set(['p-lighthouse', 'p-ohara-beach', 'p-asaichi', 'p-terrace', 'p-rapeseed'])
export const photoOf = (id: string): string | undefined =>
  OWN_PHOTO_IDS.has(id) || (USE_PHOTOS && (credits as Record<string, unknown>)[id]) ? `/photos/${id}.jpg` : undefined

export const operators: Operator[] = [
  {
    id: 'op-1',
    name: 'NPO法人 いすみ里山モビリティ',
    type: 'NPO法人',
    phone: '0470-00-1234',
    email: 'info@example.com',
    address: '千葉県いすみ市大原（デモ）',
    licenseNote: '自家用有償旅客運送（交通空白地有償運送）登録 ※デモ',
    areaIds: ['a-ohara', 'a-taito', 'a-kuniyoshi'],
    monthlyFee: 30000,
    feeRate: 0.08,
    driverRewardRate: 0.7,
    autoApprove: false,
  },
  {
    id: 'op-2',
    name: '上総中川タクシー（デモ）',
    type: 'タクシー事業者',
    phone: '0470-00-5678',
    email: 'taxi@example.com',
    address: '千葉県いすみ市（デモ）',
    licenseNote: '一般乗用旅客自動車運送事業 ※デモ',
    areaIds: ['a-nakagawa'],
    monthlyFee: 30000,
    feeRate: 0.08,
    driverRewardRate: 0.7,
    autoApprove: true,
  },
]

const areasRaw: Area[] = [
  {
    id: 'a-ohara',
    name: '大原・港エリア',
    description: '大原駅周辺から漁港・海岸へ。朝市や海鮮グルメを巡るなら。',
    operatorId: 'op-1',
    status: 'active',
    serviceStart: '08:00',
    serviceEnd: '18:00',
    closedWeekdays: [3],
    scene: 'harbor',
  },
  {
    id: 'a-taito',
    name: '太東・海岸エリア',
    description: '灯台と砂浜、サーフカフェ。海沿いの宿への送迎も。',
    operatorId: 'op-1',
    status: 'active',
    serviceStart: '08:00',
    serviceEnd: '18:00',
    closedWeekdays: [3],
    scene: 'lighthouse',
  },
  {
    id: 'a-kuniyoshi',
    name: '国吉・里山エリア',
    description: 'いすみ鉄道の沿線、棚田や古民家カフェ、里山の温泉へ。',
    operatorId: 'op-1',
    status: 'active',
    serviceStart: '08:30',
    serviceEnd: '17:30',
    closedWeekdays: [3],
    scene: 'terrace',
  },
  {
    id: 'a-nakagawa',
    name: '上総中川エリア',
    description: '現在、運行開始に向けて準備中です。',
    operatorId: 'op-2',
    status: 'preparing',
    serviceStart: '09:00',
    serviceEnd: '17:00',
    closedWeekdays: [3],
    scene: 'forest',
  },
]

const placesRaw: Place[] = [
  // --- 駅 ---
  { id: 'p-ohara-st', name: '大原駅', category: 'station', areaId: 'a-ohara', lat: 35.2536, lng: 140.3897, address: 'いすみ市大原（JR外房線・いすみ鉄道）', description: 'JR外房線といすみ鉄道が乗り入れる、いすみ市の玄関口。', scene: 'station', tags: ['JR外房線', 'いすみ鉄道'], recommended: false, pickupEnabled: true },
  { id: 'p-taito-st', name: '太東駅', category: 'station', areaId: 'a-taito', lat: 35.3042, lng: 140.4172, address: 'いすみ市岬町（JR外房線）', description: '太東海岸や灯台の最寄り駅。', scene: 'station', tags: ['JR外房線'], recommended: false, pickupEnabled: true },
  { id: 'p-kuni-st', name: '国吉駅', category: 'station', areaId: 'a-kuniyoshi', lat: 35.2756, lng: 140.3305, address: 'いすみ市国吉（いすみ鉄道）', description: 'いすみ鉄道の沿線駅。春は菜の花、秋は田園の景色が人気。', scene: 'rail', tags: ['いすみ鉄道'], recommended: false, pickupEnabled: true },
  { id: 'p-nakagawa-st', name: '上総中川駅', category: 'station', areaId: 'a-nakagawa', lat: 35.2905, lng: 140.2985, address: 'いすみ市（いすみ鉄道）', description: 'いすみ鉄道の沿線駅。', scene: 'rail', tags: ['いすみ鉄道'], recommended: false, pickupEnabled: true },
  // --- 観光 ---
  { id: 'p-lighthouse', name: '太東崎灯台', category: 'sightseeing', areaId: 'a-taito', lat: 35.3095, lng: 140.4385, address: 'いすみ市岬町（デモ）', description: '太平洋を見渡す白い灯台。断崖の上から九十九里の海岸線を一望できます。', scene: 'lighthouse', tags: ['絶景', '海', '散策'], recommended: true, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-ohara-beach', name: '大原海岸', category: 'sightseeing', areaId: 'a-ohara', lat: 35.2491, lng: 140.4168, address: 'いすみ市大原（デモ）', description: '遠浅の砂浜が続く海水浴場。夏はサーファーでにぎわいます。', scene: 'sea', tags: ['海', 'サーフィン', '写真'], recommended: true, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-asaichi', name: '大原漁港 朝市広場', category: 'sightseeing', areaId: 'a-ohara', lat: 35.2445, lng: 140.4098, address: 'いすみ市大原（デモ）', description: '水揚げされたばかりの魚介や干物が並ぶ市場。伊勢えびの産地として知られます。', scene: 'harbor', tags: ['市場', '海鮮', '買い物'], recommended: true, pickupEnabled: true, stayMinutes: 45 },
  { id: 'p-terrace', name: '里山の棚田展望台', category: 'sightseeing', areaId: 'a-kuniyoshi', lat: 35.2867, lng: 140.3352, address: 'いすみ市（デモ）', description: '段々に連なる田んぼを見下ろす展望スポット。夕暮れ時の景色が格別です。', scene: 'terrace', tags: ['絶景', '里山', '写真'], recommended: true, pickupEnabled: true, stayMinutes: 40 },
  { id: 'p-rapeseed', name: 'いすみ鉄道 菜の花ビュースポット', category: 'sightseeing', areaId: 'a-kuniyoshi', lat: 35.2698, lng: 140.3441, address: 'いすみ市（デモ）', description: '線路沿いに広がる菜の花畑と、のどかなローカル線の風景。', scene: 'rail', tags: ['鉄道', '写真', '季節の花'], recommended: true, pickupEnabled: true, stayMinutes: 40 },
  // --- 飲食 ---
  { id: 'p-seafood', name: '海鮮食堂 港のまるさん', category: 'restaurant', areaId: 'a-ohara', lat: 35.2467, lng: 140.4072, address: 'いすみ市大原（デモ）', description: '漁港直送の刺身定食と、名物の海鮮丼。昼どきは行列ができる人気店。', scene: 'food', tags: ['海鮮', 'ランチ'], recommended: true, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-engawa', name: '古民家カフェ 縁側', category: 'restaurant', areaId: 'a-kuniyoshi', lat: 35.2782, lng: 140.3398, address: 'いすみ市国吉（デモ）', description: '築100年の古民家で味わう、地元野菜のランチとスイーツ。', scene: 'cafe', tags: ['カフェ', '古民家'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-surfcafe', name: '太東ビーチ サーフカフェ', category: 'restaurant', areaId: 'a-taito', lat: 35.2972, lng: 140.4251, address: 'いすみ市岬町（デモ）', description: '海を眺めながらコーヒーと軽食を。テラス席が人気です。', scene: 'terrace', tags: ['カフェ', '海'], recommended: false, pickupEnabled: true, stayMinutes: 50 },
  // --- 宿泊 ---
  { id: 'p-inn', name: '海辺の宿 いすみ庵', category: 'lodging', areaId: 'a-taito', lat: 35.3011, lng: 140.4302, address: 'いすみ市岬町（デモ）', description: '海まで徒歩3分の小さな宿。夕食は地魚の舟盛りが評判。', scene: 'inn', tags: ['宿', '海'], recommended: false, pickupEnabled: true },
  { id: 'p-onsen', name: '里山の湯 ほたる', category: 'lodging', areaId: 'a-kuniyoshi', lat: 35.2921, lng: 140.3214, address: 'いすみ市（デモ）', description: '田園に囲まれた日帰り入浴もできる温泉宿。', scene: 'onsen', tags: ['温泉', '宿'], recommended: true, pickupEnabled: true, stayMinutes: 90 },
  { id: 'p-guest', name: '大原ゲストハウス 潮騒', category: 'lodging', areaId: 'a-ohara', lat: 35.2514, lng: 140.3951, address: 'いすみ市大原（デモ）', description: '駅から近いサーファー御用達のゲストハウス。', scene: 'inn', tags: ['宿', '駅近'], recommended: false, pickupEnabled: true },

  // --- 追加: 観光スポット ---
  { id: 'p-hiaura', name: '日在浦 海の展望ポイント', category: 'sightseeing', areaId: 'a-ohara', lat: 35.2483, lng: 140.4041, address: 'いすみ市大原（デモ）', description: '入り江と岩礁が続く景勝地。朝日と夕日の写真撮影に人気です。', scene: 'sea', tags: ['絶景', '海', '写真'], recommended: true, pickupEnabled: true, stayMinutes: 45 },
  { id: 'p-shrine', name: '大原の杜 古社', category: 'sightseeing', areaId: 'a-ohara', lat: 35.2612, lng: 140.3902, address: 'いすみ市大原（デモ）', description: '大きな杉に囲まれた静かな神社。朝の散策にぴったりです。', scene: 'forest', tags: ['神社', '散策'], recommended: false, pickupEnabled: true, stayMinutes: 30 },
  { id: 'p-sake', name: '地酒の蔵 見学処', category: 'sightseeing', areaId: 'a-ohara', lat: 35.2561, lng: 140.3826, address: 'いすみ市大原（デモ）', description: '地元の酒蔵を見学し、試飲や買い物が楽しめます（運転者は試飲不可）。', scene: 'cafe', tags: ['体験', 'お土産'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-taito-park', name: '太東海浜公園', category: 'sightseeing', areaId: 'a-taito', lat: 35.3004, lng: 140.4291, address: 'いすみ市岬町（デモ）', description: '広い砂浜と松林の公園。ピクニックや海辺の散歩に。', scene: 'sea', tags: ['海', '公園', '家族向け'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-sunrise', name: '日の出ヶ丘 展望台', category: 'sightseeing', areaId: 'a-taito', lat: 35.3112, lng: 140.4156, address: 'いすみ市岬町（デモ）', description: '水平線から昇る朝日を望む小高い丘の展望台。', scene: 'terrace', tags: ['絶景', '朝日'], recommended: true, pickupEnabled: true, stayMinutes: 40 },
  { id: 'p-hotaru', name: '蛍の里 散策路', category: 'sightseeing', areaId: 'a-kuniyoshi', lat: 35.2953, lng: 140.3101, address: 'いすみ市（デモ）', description: '小川沿いの里山散策路。初夏には蛍が舞います。', scene: 'forest', tags: ['里山', '散策'], recommended: false, pickupEnabled: true, stayMinutes: 50 },
  { id: 'p-ichigo', name: '里山いちご狩り農園', category: 'sightseeing', areaId: 'a-kuniyoshi', lat: 35.2702, lng: 140.3512, address: 'いすみ市（デモ）', description: '季節の果物狩りが楽しめる農園。家族連れに人気です。', scene: 'farm', tags: ['体験', '家族向け'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  // --- 追加: 飲食 ---
  { id: 'p-sushi', name: '寿司処 いすみ浜', category: 'restaurant', areaId: 'a-ohara', lat: 35.2481, lng: 140.4012, address: 'いすみ市大原（デモ）', description: '地魚の握りと伊勢えびの味噌汁が人気の寿司店。', scene: 'sushi', tags: ['海鮮', '寿司'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-bakery', name: '里山ベーカリー 麦の穂', category: 'restaurant', areaId: 'a-kuniyoshi', lat: 35.2811, lng: 140.3362, address: 'いすみ市国吉（デモ）', description: '地元の小麦と米粉のパンが並ぶ小さなパン屋。', scene: 'bread', tags: ['パン', 'カフェ'], recommended: false, pickupEnabled: true, stayMinutes: 30 },
  // --- 追加: 宿泊 ---
  { id: 'p-sakura', name: '旅館 さくら荘', category: 'lodging', areaId: 'a-ohara', lat: 35.2531, lng: 140.4006, address: 'いすみ市大原（デモ）', description: '漁港近くの昔ながらの旅館。朝獲れの魚の朝食が自慢。', scene: 'ryokan', tags: ['旅館', '朝食つき'], recommended: false, pickupEnabled: true },
  { id: 'p-misaki', name: '民宿 みさき荘', category: 'lodging', areaId: 'a-taito', lat: 35.3052, lng: 140.4252, address: 'いすみ市岬町（デモ）', description: '家族経営のあたたかい民宿。海まで歩いてすぐ。', scene: 'ryokan', tags: ['民宿', '海'], recommended: false, pickupEnabled: true },
  { id: 'p-pension', name: 'ペンション 潮風', category: 'lodging', areaId: 'a-taito', lat: 35.3068, lng: 140.4331, address: 'いすみ市岬町（デモ）', description: '灯台の近くにある洋風のペンション。', scene: 'inn', tags: ['ペンション', '灯台近く'], recommended: false, pickupEnabled: true },
  { id: 'p-resort', name: '海の見えるホテル いすみ', category: 'lodging', areaId: 'a-taito', lat: 35.2951, lng: 140.4341, address: 'いすみ市岬町（デモ）', description: '全室オーシャンビューのホテル。大浴場あり。', scene: 'hotel', tags: ['ホテル', '絶景'], recommended: true, pickupEnabled: true },
  { id: 'p-koimin', name: '古民家の宿 縁（えにし）', category: 'lodging', areaId: 'a-kuniyoshi', lat: 35.2763, lng: 140.3481, address: 'いすみ市（デモ）', description: '1日1組限定の古民家一棟貸し。囲炉裏のある暮らしを体験。', scene: 'kominka', tags: ['古民家', '一棟貸し'], recommended: true, pickupEnabled: true },
  { id: 'p-glamp', name: 'いすみ里山グランピング', category: 'lodging', areaId: 'a-kuniyoshi', lat: 35.2992, lng: 140.3162, address: 'いすみ市（デモ）', description: '森の中のテントヴィラ。満天の星空とバーベキュー。', scene: 'tent', tags: ['グランピング', '星空'], recommended: true, pickupEnabled: true },
]

export const areas: Area[] = areasRaw.map((a) => ({ ...a, photoUrl: photoOf(a.id) }))
export const places: Place[] = placesRaw.map((p) => ({ ...p, photoUrl: photoOf(p.id) }))

export const tourists: Tourist[] = [
  { id: 't-1', name: '佐藤 美咲', email: 'misaki@example.com', phone: '090-0000-1111', homeCity: '東京都' },
  { id: 't-2', name: '田中 翔太', email: 'tanaka@example.com', phone: '090-0000-2222', homeCity: '神奈川県' },
  { id: 't-3', name: '山田 由美', email: 'yamada@example.com', phone: '090-0000-3333', homeCity: '埼玉県' },
  { id: 't-4', name: '中島 大輔', email: 'nakajima@example.com', phone: '090-0000-4444', homeCity: '千葉県' },
  { id: 't-5', name: '小川 彩', email: 'ogawa@example.com', phone: '090-0000-5555', homeCity: '東京都' },
  { id: 't-6', name: '林 拓也', email: 'hayashi@example.com', phone: '090-0000-6666', homeCity: '茨城県' },
  { id: 't-7', name: '森田 恵', email: 'morita@example.com', phone: '090-0000-7777', homeCity: '愛知県' },
  { id: 't-8', name: '石井 達也', email: 'ishii@example.com', phone: '090-0000-8888', homeCity: '大阪府' },
  { id: 't-9', name: '松田 梨花', email: 'matsuda@example.com', phone: '090-0000-9999', homeCity: '東京都' },
  { id: 't-10', name: '井上 健', email: 'inoue@example.com', phone: '090-1111-0000', homeCity: '神奈川県' },
  { id: 't-11', name: '木村 真由', email: 'kimura@example.com', phone: '090-2222-0000', homeCity: '静岡県' },
  { id: 't-12', name: '清水 亮', email: 'shimizu@example.com', phone: '090-3333-0000', homeCity: '栃木県' },
]

const base = { operatorId: 'op-1', shiftStart: '08:00', shiftEnd: '18:00' }
const std = ['普通自動車免許', '自家用有償旅客運送 運転者講習 修了', '応急手当講習 修了']

export const drivers: Driver[] = [
  { ...base, id: 'd-1', name: '鈴木 和夫', age: 68, phone: '090-1000-0001', status: 'approved', online: true, vehicleName: 'トヨタ シエンタ', plate: '千葉 500 あ 12-34', capacity: 4, qualifications: std, weekdays: [0, 1, 2, 4, 6], rating: 4.9, tripCount: 212, registeredAt: '2025-04-02', note: '地元生まれ。観光案内も得意です。' },
  { ...base, id: 'd-2', name: '高橋 恵子', age: 54, phone: '090-1000-0002', status: 'approved', online: true, vehicleName: 'ホンダ フリード', plate: '千葉 500 い 56-78', capacity: 5, qualifications: std, weekdays: [1, 2, 4, 5, 6], rating: 4.8, tripCount: 168, registeredAt: '2025-05-18' },
  { ...base, id: 'd-3', name: '渡辺 勇', age: 61, phone: '090-1000-0003', status: 'approved', online: false, vehicleName: 'トヨタ ハイエース', plate: '千葉 300 う 90-12', capacity: 8, qualifications: [...std, '普通自動車第二種免許'], weekdays: [0, 2, 5, 6], rating: 4.7, tripCount: 143, registeredAt: '2025-06-01' },
  { ...base, id: 'd-4', name: '小林 誠', age: 47, phone: '090-1000-0004', status: 'approved', online: true, vehicleName: 'トヨタ アクア', plate: '千葉 500 え 34-56', capacity: 4, qualifications: ['普通自動車第二種免許', '応急手当講習 修了'], weekdays: [0, 1, 4, 6], rating: 4.6, tripCount: 97, registeredAt: '2025-08-10' },
  { ...base, id: 'd-5', name: '伊藤 清', age: 72, phone: '090-1000-0005', status: 'approved', online: false, vehicleName: 'スズキ ソリオ', plate: '千葉 580 お 78-90', capacity: 4, qualifications: std, weekdays: [1, 4, 5], shiftStart: '09:00', shiftEnd: '15:00', operatorId: 'op-1', rating: 4.9, tripCount: 64, registeredAt: '2025-09-22' },
  { ...base, id: 'd-6', name: '中村 さやか', age: 39, phone: '090-1000-0006', status: 'approved', online: true, vehicleName: 'ホンダ N-BOX', plate: '千葉 580 か 11-22', capacity: 4, qualifications: std, weekdays: [0, 2, 5, 6], rating: 4.8, tripCount: 51, registeredAt: '2025-10-30' },
  { ...base, id: 'd-7', name: '山本 健太', age: 58, phone: '090-1000-0007', status: 'pending', online: false, vehicleName: 'ダイハツ タント', plate: '千葉 580 き 33-44', capacity: 4, qualifications: ['普通自動車免許', '自家用有償旅客運送 運転者講習 修了'], weekdays: [1, 2, 4], rating: 0, tripCount: 0, registeredAt: '2026-11-24', note: '定年退職後、地域のためにお役に立ちたいです。' },
  { ...base, id: 'd-8', name: '加藤 久美', age: 63, phone: '090-1000-0008', status: 'pending', online: false, vehicleName: 'トヨタ ルーミー', plate: '千葉 530 く 55-66', capacity: 4, qualifications: ['普通自動車免許', '応急手当講習 修了'], weekdays: [5, 6, 0], rating: 0, tripCount: 0, registeredAt: '2026-11-26', note: '週末のみ稼働希望。講習は受講予定です。' },
  { ...base, id: 'd-9', name: '', age: 0, phone: '', status: 'draft', online: false, vehicleName: '', plate: '', capacity: 4, qualifications: [], weekdays: [], rating: 0, tripCount: 0, registeredAt: '' },
  { ...base, id: 'd-10', name: '松本 哲', age: 66, phone: '090-1000-0010', status: 'rejected', online: false, vehicleName: 'マツダ デミオ', plate: '千葉 500 け 77-88', capacity: 4, qualifications: ['普通自動車免許'], weekdays: [1], rating: 0, tripCount: 0, registeredAt: '2026-10-15', reviewNote: '運転者講習の修了証が未提出のため。修了後に再申請をお願いします。' },
]

/** トップのメインビジュアル (ユーザー提供の写真)。USE_PHOTOS とは独立して常に表示する */
export const HERO_PHOTO = '/photos/hero.jpg'
