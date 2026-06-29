import { E } from '@/store'
import { Panel, Notice } from '@/components/game/Panel'
import { SectionTitle } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'

export default function SaveView() {
  const saves = E.listLocalSaves()
  function loadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => E.loadFromText(r.result as string, 'imported'); r.readAsText(f)
  }
  return (
    <Panel>
      <SectionTitle icon="💾">Saves</SectionTitle>
      <Notice>Salve em arquivo <b>.json</b> para ter vários saves e dar load quando quiser. O jogo também guarda saves rápidos no navegador.</Notice>
      <div className="my-3 flex flex-wrap gap-2">
        <Button onClick={() => E.downloadSave()}>⬇️ Baixar save (.json)</Button>
        <label className="inline-flex cursor-pointer items-center rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-semibold hover:border-primary/60">
          ⬆️ Carregar arquivo
          <input type="file" accept=".json" className="hidden" onChange={loadFile} />
        </label>
        <Button variant="secondary" onClick={() => { if (confirm('Começar um novo jogo? (baixe seu save antes para não perder o progresso)')) E.newGameReset() }}>🆕 Novo jogo</Button>
      </div>
      <h3 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Saves no navegador</h3>
      {saves.length ? saves.map(([k, s]: any) => (
        <div key={k} className="flex items-center gap-2 border-b border-border py-2">
          <div className="flex-1"><b>{s.name}</b> <span className="text-xs text-muted-foreground">— {s.date} · slot "{k}"</span></div>
          <Button size="sm" variant="secondary" onClick={() => E.loadFromText(s.data, k)}>Carregar</Button>
        </div>
      )) : <p className="text-sm text-muted-foreground">Nenhum save local ainda.</p>}
    </Panel>
  )
}
