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
  ryokan: () => (
    <>
      <rect width="400" height="260" fill="#e3ecea" />
      <circle cx="320" cy="62" r="26" fill="#f4deaa" />
      <path d="M0 150q120-40 240-14t160-10v134H0z" fill="#9bb892" />
      <rect y="200" width="400" height="60" fill="#d8cfb8" />
      <rect x="70" y="128" width="260" height="72" fill="#f6f0e0" />
      <path d="M50 132l30-34h240l30 34z" fill="#3b4a52" />
      <path d="M50 132h300" stroke="#2a363c" strokeWidth="5" />
      <rect x="170" y="150" width="60" height="50" fill="#5a3f33" />
      <path d="M176 150h48v26h-48z" fill="#1f3a5f" />
      <path d="M200 150v26" stroke="#e9ecef" strokeWidth="2" />
      {[96, 126, 262, 292].map((x) => <rect key={x} x={x} y="150" width="22" height="30" fill="#f2b45a" stroke="#7a5a3a" strokeWidth="3" />)}
      <ellipse cx="46" cy="170" rx="8" ry="11" fill="#c7503f" />
      <path d="M340 200v-60M340 150c18-6 30 4 40 0M340 168c16-4 28 4 38 0" stroke="#4b6b43" strokeWidth="5" fill="none" strokeLinecap="round" />
    </>
  ),
  kominka: () => (
    <>
      <rect width="400" height="260" fill="#d9e8ee" />
      <circle cx="80" cy="60" r="24" fill="#f6e0a5" />
      <path d="M0 150q140-34 280-8t120-4v122H0z" fill="#8fb27a" />
      <rect y="206" width="400" height="54" fill="#6a9457" />
      <rect x="90" y="140" width="220" height="68" fill="#efe4cb" />
      <path d="M62 146L130 62h140l68 84z" fill="#b8924f" />
      <path d="M62 146L130 62h140l68 84" fill="none" stroke="#8a6a35" strokeWidth="4" />
      <path d="M100 120h200M84 134h232" stroke="#9c7a3e" strokeWidth="3" />
      <g stroke="#5a3f33" strokeWidth="4"><path d="M110 160h180v42H110z" fill="#cfe1e6" /><path d="M155 160v42M200 160v42M245 160v42" /></g>
      <path d="M340 208v-52" stroke="#6b4f3b" strokeWidth="8" />
      <circle cx="340" cy="140" r="26" fill="#3f7457" />
    </>
  ),
  tent: () => (
    <>
      <rect width="400" height="260" fill="#1f3b4d" />
      {Array.from({ length: 26 }).map((_, i) => <circle key={i} cx={(i * 67) % 400} cy={10 + ((i * 41) % 110)} r={i % 3 ? 1.4 : 2.2} fill="#f6efd4" />)}
      <circle cx="330" cy="50" r="18" fill="#f6efd4" />
      <path d="M0 170l60-46 70 40 80-60 190 80v76H0z" fill="#2c5445" />
      <rect y="200" width="400" height="60" fill="#25473a" />
      <path d="M120 206a80 74 0 0 1 160 0z" fill="#f3e9d2" />
      <path d="M120 206a80 74 0 0 1 160 0" fill="none" stroke="#d8cdb2" strokeWidth="3" />
      <path d="M170 206a30 40 0 0 1 60 0z" fill="#f2b45a" />
      <path d="M40 120l16 50H24zM40 96l20 56H20zM360 110l18 56h-36zM336 130l16 40h-32z" fill="#1f4034" />
      <path d="M20 90q180 40 360-6" fill="none" stroke="#f6d98a" strokeWidth="2" strokeDasharray="1 14" strokeLinecap="round" />
    </>
  ),
  hotel: () => (
    <>
      <rect width="400" height="260" fill="#cfe5ee" />
      <circle cx="320" cy="56" r="26" fill="#f6e0a5" />
      <rect y="130" width="400" height="70" fill="#4b8794" />
      {waves(150)}
      <rect y="200" width="400" height="60" fill="#e0d2ae" />
      <rect x="110" y="60" width="150" height="148" fill="#f7f4ec" />
      <rect x="110" y="60" width="150" height="14" fill="#3b4a52" />
      {Array.from({ length: 4 }).map((_, r) => Array.from({ length: 5 }).map((__, c) => (
        <rect key={`${r}-${c}`} x={122 + c * 27} y={86 + r * 29} width="16" height="16" fill={(r + c) % 3 === 0 ? '#f2b45a' : '#9cc3d1'} />
      )))}
      <rect x="168" y="178" width="34" height="30" fill="#3b4a52" />
      <rect x="260" y="110" width="70" height="98" fill="#ece5d3" />
      <rect x="260" y="110" width="70" height="8" fill="#3b4a52" />
    </>
  ),
  sushi: () => (
    <>
      <rect width="400" height="260" fill="#efe6d2" />
      <rect x="40" y="170" width="320" height="22" rx="4" fill="#7a5a3a" />
      <ellipse cx="200" cy="168" rx="150" ry="30" fill="#f8f4ea" />
      <g>
        <rect x="110" y="120" width="70" height="34" rx="12" fill="#fbf8f0" />
        <path d="M100 126q50-26 90 0l-6 18q-38 14-78 0z" fill="#ee7b5f" />
        <rect x="215" y="120" width="70" height="34" rx="12" fill="#fbf8f0" />
        <path d="M205 126q50-26 90 0l-6 18q-38 14-78 0z" fill="#f4c26b" />
      </g>
      <path d="M312 150a22 22 0 0 1 24-22" fill="none" stroke="#7aa35f" strokeWidth="8" strokeLinecap="round" />
      <rect x="60" y="64" width="6" height="86" rx="3" fill="#6b4f3b" transform="rotate(14 60 64)" />
    </>
  ),
  bread: () => (
    <>
      <rect width="400" height="260" fill="#f0e2c6" />
      <rect y="176" width="400" height="84" fill="#b98c5e" />
      <path d="M60 176q0-64 62-64t62 64z" fill="#d79a54" />
      <path d="M88 150l12 14M120 140l8 20M150 150l-6 16" stroke="#f0cf8f" strokeWidth="5" strokeLinecap="round" />
      <ellipse cx="258" cy="156" rx="64" ry="34" fill="#e2ab63" />
      <path d="M214 148q44 22 88 0" fill="none" stroke="#c28845" strokeWidth="4" />
      <path d="M338 80q-10 26 0 50M358 76q-10 26 0 50" stroke="#f9f5e8" strokeWidth="4" fill="none" strokeLinecap="round" strokeOpacity=".8" />
      <rect x="30" y="196" width="340" height="10" fill="#8f6a42" />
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
