/**
 * ドメイン型定義
 * Supabase 接続時は各 interface をそのままテーブル定義 (snake_case への変換は services 層で行う) に対応させる。
 */

export type Role = 'tourist' | 'operator' | 'driver'

export type PlaceCategory = 'station' | 'sightseeing' | 'restaurant' | 'lodging'

/** 写真の代わりに使うイラスト種別 (本番では photoUrl に置き換え) */
export type SceneKind =
  | 'sea' | 'lighthouse' | 'harbor' | 'terrace' | 'rail' | 'station'
  | 'cafe' | 'onsen' | 'inn' | 'forest' | 'food' | 'farm'
  | 'ryokan' | 'kominka' | 'tent' | 'hotel' | 'sushi' | 'bread'

export interface Area {
  id: string
  name: string
  description: string
  operatorId: string
  status: 'active' | 'preparing' | 'suspended'
  serviceStart: string // "08:00"
  serviceEnd: string // "18:00"
  /** 定休曜日 0=日 ... 6=土 */
  closedWeekdays: number[]
  scene: SceneKind
  photoUrl?: string
}

export interface Place {
  id: string
  name: string
  category: PlaceCategory
  areaId: string
  lat: number
  lng: number
  address: string
  description: string
  scene: SceneKind
  photoUrl?: string
  tags: string[]
  recommended: boolean
  /** 乗降場所として利用可能か (事業者が管理) */
  pickupEnabled: boolean
  stayMinutes?: number
}

export type OperatorType = 'NPO法人' | '自治体' | 'タクシー事業者'

export interface Operator {
  id: string
  name: string
  type: OperatorType
  phone: string
  email: string
  address: string
  licenseNote: string
  areaIds: string[]
  monthlyFee: number // 円
  feeRate: number // 0.08
  driverRewardRate: number // 0.7
  autoApprove: boolean
}

export interface Tourist {
  id: string
  name: string
  email: string
  phone: string
  homeCity: string
}

export type DriverStatus = 'draft' | 'pending' | 'approved' | 'rejected' | 'suspended'

export interface Driver {
  id: string
  name: string
  age: number
  phone: string
  operatorId: string
  status: DriverStatus
  /** 稼働中 (オンライン) か */
  online: boolean
  vehicleName: string
  plate: string
  capacity: number
  qualifications: string[]
  /** 稼働可能曜日 0=日 ... 6=土 */
  weekdays: number[]
  shiftStart: string
  shiftEnd: string
  rating: number
  tripCount: number
  registeredAt: string
  note?: string
  /** 審査メモ (却下理由など) */
  reviewNote?: string
}

/** 運行主体による予約の承認状態 */
export type BookingStatus = 'requested' | 'approved' | 'rejected' | 'cancelled' | 'completed'
/** ドライバー側の送迎状態: 配車確定 → 迎車中 → 到着済み → 乗車中 → 送迎完了 */
export type TripStatus = 'assigned' | 'pickup' | 'arrived' | 'riding' | 'done'

export type PaymentMethod = 'card' | 'paypay' | 'onsite'

export interface Booking {
  id: string
  code: string
  touristId: string
  operatorId: string
  areaId: string
  pickupId: string
  destinationId: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  passengers: number
  fare: number
  note?: string
  status: BookingStatus
  driverId: string | null
  tripStatus: TripStatus | null
  paymentMethod: PaymentMethod
  paymentStatus: 'paid' | 'unpaid' | 'refunded'
  cancelFee?: number
  cancelReason?: string
  createdAt: string
  /** 往復・宿泊プランなど、まとめて予約した送迎の共通ID */
  groupId?: string
  /** セット内での役割 (例: 「宿へ（到着）」) */
  legLabel?: string
}

export type JobStatus = 'open' | 'filled' | 'closed'

export interface Job {
  id: string
  operatorId: string
  bookingId: string
  title: string
  pay: number
  note: string
  status: JobStatus
  createdAt: string
}

export type ApplicationStatus = 'applied' | 'accepted' | 'rejected' | 'withdrawn'

export interface Application {
  id: string
  jobId: string
  driverId: string
  status: ApplicationStatus
  message: string
  createdAt: string
}

export interface Session {
  role: Role
  touristId: string
  operatorId: string
  driverId: string
}

export interface DbState {
  version: number
  areas: Area[]
  places: Place[]
  operators: Operator[]
  tourists: Tourist[]
  drivers: Driver[]
  bookings: Booking[]
  jobs: Job[]
  applications: Application[]
  session: Session
  /** デモ用: 決済エラーを疑似的に発生させる */
  simulatePaymentError: boolean
}
