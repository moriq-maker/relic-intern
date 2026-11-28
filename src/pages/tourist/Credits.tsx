import { useDb } from '@/services/db'
import credits from '@/data/photoCredits.json'

type C = { title: string; artist: string; license: string; url: string }

/** 写真の出典・ライセンス表記 (CC BY / CC BY-SA は表示が必須) */
export default function Credits() {
  const { places, areas } = useDb()
  const label = (id: string) => (id === 'hero' ? 'トップ画像' : places.find((p) => p.id === id)?.name ?? areas.find((a) => a.id === id)?.name ?? id)
  return (
    <div className="px-4 pb-10 pt-5">
      <h1 className="text-xl font-bold lg:text-2xl">写真の出典</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
        掲載写真は Wikimedia Commons の、いすみ市周辺で撮影された写真および関連する一般的な写真（クリエイティブ・コモンズ等）です。
        デモ用のイメージであり、施設そのものの写真とは限りません。実際の運用では、各施設・運行事業者から提供された写真に差し替えます。
      </p>
      <ul className="mt-4 divide-y rounded-md border bg-card text-sm">
        {Object.entries(credits as Record<string, C>).map(([id, c]) => (
          <li key={id} className="flex flex-col gap-0.5 px-4 py-3 lg:flex-row lg:items-center lg:gap-4">
            <span className="w-56 shrink-0 font-bold">{label(id)}</span>
            <a href={c.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate text-primary underline">{c.title}</a>
            <span className="text-xs text-muted-foreground">{c.artist}・{c.license}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}
