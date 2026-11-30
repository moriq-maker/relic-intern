/**
 * マスターデータ (千葉県いすみ市モデル)
 * 施設・場所は実在するものを、公開情報（予約サイト・自治体・観光サイト・国土地理院の住所検索）で確認して収録。
 * ただし各施設・運行事業者との提携はなく、営業状況・料金・空室・運行はすべてデモ用の架空データ。
 */
import type { Area, Driver, Operator, Place, Tourist } from '@/types'
import credits from './photoCredits.json'

/** 写真があるIDだけ /public/photos/<id>.jpg を返す。出典は photoCredits.json */
/** 写真表示の切替。false の間はイラスト(SceneImage)を表示する。写真ファイルは public/photos に残してある */
export const USE_PHOTOS = false
/** ユーザーから提供された写真がある場所。USE_PHOTOS に関係なく常に写真を表示する */
const OWN_PHOTO_IDS = new Set(['p-lighthouse', 'p-ohara-beach', 'p-asaichi', 'p-park', 'p-kido', 'p-kaiyuji', 'p-ebiya', 'p-isabaya'])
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
  { id: 'a-ohara', name: '大原・港エリア', description: '大原駅周辺から大原漁港へ。港の朝市や海の幸、海水浴場を巡るなら。', operatorId: 'op-1', status: 'active', serviceStart: '08:00', serviceEnd: '18:00', closedWeekdays: [3], scene: 'harbor' },
  { id: 'a-taito', name: '太東・海岸エリア', description: '九十九里浜の南端、太東埼灯台と海沿いの宿へ。', operatorId: 'op-1', status: 'active', serviceStart: '08:00', serviceEnd: '18:00', closedWeekdays: [3], scene: 'lighthouse' },
  { id: 'a-kuniyoshi', name: '国吉・里山エリア', description: 'いすみ鉄道の沿線、古刹や牧場、里山の古民家の宿へ。', operatorId: 'op-1', status: 'active', serviceStart: '08:30', serviceEnd: '17:30', closedWeekdays: [3], scene: 'terrace' },
  { id: 'a-nakagawa', name: '上総中川エリア', description: '現在、運行開始に向けて準備中です。', operatorId: 'op-2', status: 'preparing', serviceStart: '09:00', serviceEnd: '17:00', closedWeekdays: [3], scene: 'forest' },
]

const placesRaw: Place[] = [
  { id: 'p-ohara-st', name: '大原駅', category: 'station', areaId: 'a-ohara', lat: 35.25053, lng: 140.39072, address: 'いすみ市大原（JR外房線・いすみ鉄道）', description: 'JR外房線といすみ鉄道が乗り入れる、いすみ市の玄関口。', scene: 'station', tags: ['JR外房線', 'いすみ鉄道'], recommended: false, pickupEnabled: true },
  { id: 'p-taito-st', name: '太東駅', category: 'station', areaId: 'a-taito', lat: 35.32011, lng: 140.38127, address: 'いすみ市（JR外房線）', description: 'JR外房線の駅。太東エリアの最寄り駅。', scene: 'station', tags: ['JR外房線'], recommended: false, pickupEnabled: true },
  { id: 'p-kuni-st', name: '国吉駅', category: 'station', areaId: 'a-kuniyoshi', lat: 35.28047, lng: 140.31408, address: 'いすみ市国吉（いすみ鉄道）', description: 'いすみ鉄道の駅。国吉・里山エリアの最寄り駅。', scene: 'rail', tags: ['いすみ鉄道'], recommended: false, pickupEnabled: true },
  { id: 'p-nakagawa-st', name: '上総中川駅', category: 'station', areaId: 'a-nakagawa', lat: 35.28269, lng: 140.28073, address: 'いすみ市（いすみ鉄道）', description: 'いすみ鉄道の駅。', scene: 'rail', tags: ['いすみ鉄道'], recommended: false, pickupEnabled: true },
  { id: 'p-lighthouse', name: '太東埼灯台', category: 'sightseeing', areaId: 'a-taito', lat: 35.30727, lng: 140.41266, address: 'いすみ市岬町和泉3508', description: '九十九里浜の南端、太東埼の断崖にそびえる白い灯台。塔高16m、周辺から海岸線を見渡せます。', scene: 'lighthouse', tags: ['灯台', '海', '絶景'], recommended: true, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-ohara-beach', name: '大原海水浴場', category: 'sightseeing', areaId: 'a-ohara', lat: 35.24968, lng: 140.40675, address: 'いすみ市大原（八幡岬の近く）', description: '遠浅の砂浜が続く海水浴場。シャワー・トイレ・監視所があります（遊泳は例年7月中旬〜8月下旬）。※座標は八幡岬付近の目安', scene: 'sea', tags: ['海', 'サーフィン', '海水浴'], recommended: true, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-asaichi', name: '大原漁港 港の朝市', category: 'sightseeing', areaId: 'a-ohara', lat: 35.25512, lng: 140.40129, address: 'いすみ市大原11573（大原漁港）', description: '大原漁港で毎週日曜 8:00〜12:30 ごろに開かれる朝市。いすみ産の魚介や野菜などが並びます（荒天時は中止あり）。', scene: 'harbor', tags: ['朝市', '海鮮', '買い物'], recommended: true, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-park', name: '大原公園（平和の鐘）', category: 'sightseeing', areaId: 'a-ohara', lat: 35.24578, lng: 140.39841, address: 'いすみ市大原9775', description: '1994年開園。丘の上から太平洋を望める公園で、平和の鐘があります。', scene: 'terrace', tags: ['公園', '展望'], recommended: false, pickupEnabled: true, stayMinutes: 40 },
  { id: 'p-kido', name: '木戸泉酒造', category: 'sightseeing', areaId: 'a-ohara', lat: 35.25242, lng: 140.38759, address: 'いすみ市大原7635-1', description: '明治12年創業の酒蔵。大原駅から徒歩約4分。見学の可否は事前にご確認ください。', scene: 'cafe', tags: ['酒蔵', 'お土産'], recommended: false, pickupEnabled: true, stayMinutes: 40 },
  { id: 'p-kaiyuji', name: '海雄寺（銅造釈迦涅槃像）', category: 'sightseeing', areaId: 'a-kuniyoshi', lat: 35.29517, lng: 140.32863, address: 'いすみ市万木133', description: '千葉県指定文化財の銅造釈迦涅槃像（全長約5mの寝釈迦）で知られる寺。', scene: 'forest', tags: ['寺', '文化財', '散策'], recommended: true, pickupEnabled: true, stayMinutes: 30 },
  { id: 'p-ebiya', name: '海鮮・浜焼き 海老屋', category: 'restaurant', areaId: 'a-ohara', lat: 35.25371, lng: 140.3992, address: 'いすみ市大原10095-6', description: '大原漁港で獲れたイセエビや地ダコなどを扱う海鮮・浜焼きの店。大原駅から徒歩約10分。', scene: 'food', tags: ['海鮮', 'ランチ', '浜焼き'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-isabaya', name: '漁協直営 いさばや', category: 'restaurant', areaId: 'a-ohara', lat: 35.25512, lng: 140.40129, address: 'いすみ市大原11573（大原漁港内）', description: '夷隅東部漁協直営の食堂・直売所。地ダコが名物です。', scene: 'food', tags: ['海鮮', '漁協直営'], recommended: false, pickupEnabled: true, stayMinutes: 60 },
  { id: 'p-takahide', name: '高秀牧場 ミルク工房', category: 'restaurant', areaId: 'a-kuniyoshi', lat: 35.3275, lng: 140.30827, address: 'いすみ市須賀谷1339-1', description: '搾りたての牛乳を使ったジェラートなどが楽しめる牧場の工房。', scene: 'bread', tags: ['ジェラート', '牧場'], recommended: false, pickupEnabled: true, stayMinutes: 50 },
  { id: 'p-denkuro', name: '旅館 伝九郎', category: 'lodging', areaId: 'a-ohara', lat: 35.25443, lng: 140.39624, address: 'いすみ市大原8988-5', description: 'JR大原駅から徒歩約10分の旅館。', scene: 'ryokan', tags: ['旅館', '駅近'], recommended: false, pickupEnabled: true },
  { id: 'p-pfporto', name: 'PFリゾート・ポルト', category: 'lodging', areaId: 'a-ohara', lat: 35.2593, lng: 140.39774, address: 'いすみ市深堀1722-1', description: '公園に隣接し、海水浴場が近い海辺の1棟貸切の宿。愛犬と泊まれます。', scene: 'inn', tags: ['貸別荘', 'ペット可'], recommended: false, pickupEnabled: true },
  { id: 'p-solas', name: 'ISUMI Glamping Resort & Spa SOLAS', category: 'lodging', areaId: 'a-ohara', lat: 35.22502, lng: 140.37091, address: 'いすみ市釈迦谷1610-1', description: 'グランピング施設。宿泊者向けのフィンランド式サウナがあります。', scene: 'tent', tags: ['グランピング', 'サウナ'], recommended: true, pickupEnabled: true },
  { id: 'p-itsukiri', name: '五氣里（いつきり）', category: 'lodging', areaId: 'a-ohara', lat: 35.22914, lng: 140.34436, address: 'いすみ市下布施2891', description: '山を切り開いて造られた全20棟のリゾート。古民家をリノベーションしたヴィラ（温泉の湯船付き）やグランピングテントがあります。', scene: 'kominka', tags: ['リゾート', '古民家', '温泉'], recommended: true, pickupEnabled: true },
  { id: 'p-tokoro', name: 'tokoro hotel Isumi', category: 'lodging', areaId: 'a-kuniyoshi', lat: 35.27818, lng: 140.33872, address: 'いすみ市下原55', description: '築100年以上の古民家を改修した、露天風呂とサウナ付きの一組限定の宿。', scene: 'kominka', tags: ['古民家', '一組限定', 'サウナ'], recommended: true, pickupEnabled: true },
  { id: 'p-sotobo', name: '九十九里ヴィラ そとぼう', category: 'lodging', areaId: 'a-taito', lat: 35.29366, lng: 140.40399, address: 'いすみ市岬町和泉4427-1', description: '太東埼灯台の近くにあるオーシャンフロントの宿。', scene: 'hotel', tags: ['海', '絶景'], recommended: true, pickupEnabled: true },
  { id: 'p-hermit', name: 'ハーミットたいとう', category: 'lodging', areaId: 'a-taito', lat: 35.31797, lng: 140.39386, address: 'いすみ市岬町中原484-1', description: '1日1組限定の貸切の宿。ペット可。', scene: 'inn', tags: ['貸切', 'ペット可'], recommended: false, pickupEnabled: true },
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
