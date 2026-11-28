/**
 * 観光写真の代替イラスト。Place.photoUrl があればそちらを優先表示する。
 * 本番運用では実写真(Supabase Storage 等)を photoUrl に設定するだけで差し替わる。
 */
import type { ReactNode } from 'react'
import type { SceneKind } from '@/types'
import { cn } from '@/lib/utils'

const waves = (y: number, c = '#ffffff', o = 0.55) => (
  <g fill="none" stroke={c} strokeOpacity={o} strokeWidth="2" strokeLinecap="round">
    <path d={`M20 ${y}q15-8 30 0t30 0`} />
    <path d={`M150 ${y + 14}q15-8 30 0t30 0`} />
    <path d={`M270 ${y + 4}q15-8 30 0t30 0`} />
    <path d={`M60 ${y + 28}q15-8 30 0t30 0`} />
    <path d={`M230 ${y + 34}q15-8 30 0t30 0`} />
  </g>
)

const scenes: Record<SceneKind, () => ReactNode> = {
  sea: () => (
    <>
      <rect width="400" height="260" fill="#cfe5ea" />
      <circle cx="300" cy="70" r="30" fill="#f6dc9b" />
      <rect y="110" width="400" height="90" fill="#4b8794" />
      {waves(130)}
      <path d="M0 190q100-20 200-6t200-12v88H0z" fill="#ead9b4" />
      <path d="M0 225q120-14 240-4t160-8v47H0z" fill="#dcc79c" />
    </>
  ),
  lighthouse: () => (
    <>
      <rect width="400" height="260" fill="#d3e6ee" />
      <circle cx="90" cy="64" r="26" fill="#f6e0a5" />
      <rect y="120" width="400" height="80" fill="#4f8896" />
      {waves(145)}
      <path d="M130 260V170q40-40 110-34t160 20v104z" fill="#6c9a63" />
      <path d="M180 260v-60q60-20 220-6v66z" fill="#58864f" />
      <rect x="262" y="70" width="34" height="94" fill="#fbfbf6" />
      <rect x="262" y="96" width="34" height="14" fill="#c7503f" />
      <rect x="262" y="124" width="34" height="14" fill="#c7503f" />
      <path d="M256 70h46l-8-14h-30z" fill="#37433e" />
      <rect x="272" y="48" width="14" height="10" fill="#f2b45a" />
    </>
  ),
  harbor: () => (
    <>
      <rect width="400" height="260" fill="#dfe9e6" />
      <circle cx="320" cy="60" r="24" fill="#f2d79a" />
      <rect y="110" width="400" height="150" fill="#5a8f99" />
      {waves(150)}
      <path d="M0 200h400v60H0z" fill="#8e9a94" />
      <path d="M0 200h400" stroke="#6f7b75" strokeWidth="4" />
      <g>
        <path d="M60 168h80l-10 22H72z" fill="#c7503f" />
        <rect x="96" y="140" width="4" height="28" fill="#37433e" />
        <path d="M100 142l22 20h-22z" fill="#fbfbf6" />
        <path d="M230 176h90l-10 20h-70z" fill="#2f5d62" />
        <rect x="262" y="150" width="26" height="26" fill="#fbfbf6" />
      </g>
      <rect x="20" y="218" width="70" height="30" fill="#efe6d3" />
      <rect x="110" y="224" width="70" height="24" fill="#e0d3b8" />
    </>
  ),
  terrace: () => (
    <>
      <rect width="400" height="260" fill="#f4e6c8" />
      <circle cx="90" cy="68" r="30" fill="#f2b45a" fillOpacity=".85" />
      <path d="M0 110q120-50 240-20t160 8v162H0z" fill="#8fb27a" />
      <path d="M0 140q130-30 260-8t140 4v124H0z" fill="#79a064" />
      <path d="M0 175q120-24 240-6t160 0v91H0z" fill="#6a9457" />
      <path d="M0 208q120-18 240-4t160-2v58H0z" fill="#5a8449" />
      <g fill="none" stroke="#e8f0cf" strokeOpacity=".6" strokeWidth="2">
        <path d="M0 126q130-30 260-8t140 4" />
        <path d="M0 160q120-24 240-6t160 0" />
        <path d="M0 192q120-18 240-4t160-2" />
      </g>
    </>
  ),
  rail: () => (
    <>
      <rect width="400" height="260" fill="#d9ebf2" />
      <circle cx="320" cy="56" r="24" fill="#f6e0a5" />
      <path d="M0 120q100-26 200-8t200-10v50H0z" fill="#8fae85" />
      <rect y="150" width="400" height="110" fill="#ecc84d" />
      <g fill="#f4dc7e">
        {Array.from({ length: 22 }).map((_, i) => (
          <circle key={i} cx={12 + ((i * 53) % 380)} cy={168 + ((i * 37) % 80)} r="4" />
        ))}
      </g>
      <path d="M0 214h400" stroke="#7a6a52" strokeWidth="3" />
      <path d="M0 228h400" stroke="#7a6a52" strokeWidth="3" />
      <g>
        <rect x="120" y="170" width="120" height="40" rx="6" fill="#d7cf8c" />
        <rect x="120" y="190" width="120" height="8" fill="#c7503f" />
        <rect x="132" y="178" width="20" height="14" fill="#cfe5ea" />
        <rect x="162" y="178" width="20" height="14" fill="#cfe5ea" />
        <rect x="192" y="178" width="20" height="14" fill="#cfe5ea" />
        <circle cx="146" cy="212" r="6" fill="#37433e" />
        <circle cx="214" cy="212" r="6" fill="#37433e" />
      </g>
    </>
  ),
  station: () => (
    <>
      <rect width="400" height="260" fill="#dfeaf0" />
      <path d="M0 140q150-30 400-4v124H0z" fill="#a9c39a" />
      <rect x="100" y="100" width="200" height="90" fill="#f1ead8" />
      <path d="M86 102l114-44 114 44z" fill="#4d6b5c" />
      <rect x="186" y="140" width="28" height="50" fill="#37433e" />
      <rect x="120" y="124" width="40" height="30" fill="#cfe5ea" />
      <rect x="240" y="124" width="40" height="30" fill="#cfe5ea" />
      <rect x="180" y="82" width="40" height="16" fill="#fbfbf6" />
      <rect y="190" width="400" height="70" fill="#9aa39d" />
      <rect y="196" width="400" height="6" fill="#fbfbf6" fillOpacity=".7" />
    </>
  ),
  cafe: () => (
    <>
      <rect width="400" height="260" fill="#ecdcc0" />
      <rect y="170" width="400" height="90" fill="#b98c5e" />
      <rect x="60" y="40" width="130" height="110" fill="#cfe5ea" stroke="#7a5a3a" strokeWidth="8" />
      <path d="M125 40v110M60 95h130" stroke="#7a5a3a" strokeWidth="5" />
      <circle cx="150" cy="100" r="0" />
      <rect x="230" y="60" width="110" height="70" fill="#f6efe0" stroke="#7a5a3a" strokeWidth="5" />
      <path d="M244 110l22-28 18 18 16-12 26 22z" fill="#8fae85" />
      <rect x="90" y="186" width="220" height="12" rx="3" fill="#7a5a3a" />
      <rect x="120" y="198" width="8" height="46" fill="#7a5a3a" />
      <rect x="272" y="198" width="8" height="46" fill="#7a5a3a" />
      <rect x="170" y="164" width="40" height="22" rx="4" fill="#fbfbf6" />
      <path d="M210 170q14 0 14 8t-14 6" fill="none" stroke="#fbfbf6" strokeWidth="4" />
      <path d="M182 150q6-10 0-18M196 150q6-10 0-18" stroke="#fbfbf6" strokeOpacity=".8" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  onsen: () => (
    <>
      <rect width="400" height="260" fill="#2f4b48" />
      <circle cx="310" cy="64" r="22" fill="#f6e7c0" />
      <path d="M0 150l90-70 70 50 80-60 160 90v100H0z" fill="#3d6159" />
      <path d="M0 190q200-30 400 0v70H0z" fill="#27403d" />
      <rect x="110" y="150" width="170" height="60" fill="#e9dcc1" />
      <path d="M96 152l99-40 99 40z" fill="#5a3f33" />
      <rect x="130" y="170" width="26" height="24" fill="#f2b45a" />
      <rect x="180" y="170" width="26" height="24" fill="#f2b45a" />
      <rect x="230" y="170" width="26" height="24" fill="#f2b45a" />
      <g fill="none" stroke="#ffffff" strokeOpacity=".6" strokeWidth="4" strokeLinecap="round">
        <path d="M60 220q-10-14 0-26t0-24" />
        <path d="M84 224q-10-14 0-26t0-24" />
        <path d="M330 222q-10-14 0-26t0-24" />
      </g>
    </>
  ),
  inn: () => (
    <>
      <rect width="400" height="260" fill="#d5e7ec" />
      <rect y="100" width="400" height="60" fill="#5a8f99" />
      {waves(112)}
      <rect y="160" width="400" height="100" fill="#cfbf99" />
      <rect x="110" y="110" width="180" height="90" fill="#f3ecda" />
      <path d="M92 114l108-52 108 52z" fill="#8c5a45" />
      <rect x="130" y="136" width="36" height="30" fill="#f2b45a" />
      <rect x="234" y="136" width="36" height="30" fill="#f2b45a" />
      <rect x="184" y="146" width="32" height="54" fill="#5a3f33" />
      <path d="M170 90v-12h60v12" fill="#c7503f" />
    </>
  ),
  forest: () => (
    <>
      <rect width="400" height="260" fill="#e1ecdf" />
      <rect y="190" width="400" height="70" fill="#a6c490" />
      {[40, 110, 180, 250, 320].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i % 2 ? 20 : 0})`}>
          <rect x="22" y="150" width="8" height="46" fill="#6b4f3b" />
          <path d="M26 60l30 60H-4z" fill="#3f7457" />
          <path d="M26 96l36 64H-10z" fill="#356a4d" />
        </g>
      ))}
    </>
  ),
  food: () => (
    <>
      <rect width="400" height="260" fill="#efe3cc" />
      <ellipse cx="200" cy="140" rx="120" ry="30" fill="#2f5d62" />
      <path d="M80 130h240q-10 80-120 84T80 130z" fill="#3b7077" />
      <ellipse cx="200" cy="130" rx="120" ry="28" fill="#fbfbf6" />
      <ellipse cx="200" cy="128" rx="104" ry="22" fill="#f4e9c8" />
      <ellipse cx="160" cy="124" rx="26" ry="9" fill="#e8806a" />
      <ellipse cx="205" cy="120" rx="26" ry="9" fill="#f2b45a" />
      <ellipse cx="248" cy="126" rx="22" ry="8" fill="#e8806a" />
      <circle cx="190" cy="132" r="6" fill="#7aa35f" />
      <path d="M300 60l50 70M318 54l50 70" stroke="#7a5a3a" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  farm: () => scenes.terrace(),
}

export function SceneImage({ kind, photoUrl, className, alt = '' }: { kind: SceneKind; photoUrl?: string; className?: string; alt?: string }) {
  if (photoUrl) return <img src={photoUrl} alt={alt} className={cn('h-full w-full object-cover', className)} loading="lazy" />
  return (
    <svg viewBox="0 0 400 260" preserveAspectRatio="xMidYMid slice" className={cn('h-full w-full', className)} role="img" aria-label={alt || undefined} aria-hidden={alt ? undefined : true}>
      {scenes[kind]()}
    </svg>
  )
}
