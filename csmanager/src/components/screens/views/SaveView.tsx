import { E } from '@/store'
import { Panel, Notice } from '@/components/game/Panel'
import { PageHeader } from '@/components/game/primitives'
import { Button } from '@/components/ui/button'
import { Save } from 'lucide-react'

export default function SaveView() {
  const saves = E.listLocalSaves()
  const activeSlot = E.getState()?.slotName
  function loadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => E.loadFromText(r.result as string); r.readAsText(f)
  }
  return (
    <>
      <PageHeader icon={<Save className="h-5 w-5" />} title="Saves" subtitle="O jogo salva sozinho no navegador e reabre no seu último ponto · baixe um .json para migrar de dispositivo"
        help="Gerencie seus saves. O jogo salva sozinho no navegador e reabre no seu último ponto. Aqui você baixa um arquivo .json (backup ou para jogar em outro dispositivo), importa um save e pode começar um novo jogo." />

      <Panel>
        <Notice>Seu progresso é <b>salvo automaticamente no navegador</b> e restaura ao reabrir a página. Para trocar de máquina ou fazer backup permanente, <b>baixe o .json</b>.</Notice>
        <div className="mt-3 flex flex-wrap gap-2">
          <Button onClick={() => E.downloadSave()}>⬇️ Baixar save (.json)</Button>
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-border bg-secondary px-3 py-2 text-sm font-semibold transition-colors hover:border-primary/60">
            ⬆️ Carregar arquivo
            <input type="file" accept=".json" className="hidden" onChange={loadFile} />
          </label>
          <Button variant="ghost" className="text-red2 hover:text-red2" onClick={() => { if (confirm('Começar um novo jogo? Sua carreira atual continua guardada na lista de saves do navegador.')) E.newGameReset() }}>🆕 Novo jogo</Button>
        </div>
      </Panel>

      <Panel>
        <h3 className="mb-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">Saves no navegador</h3>
        {saves.length ? (
          <div className="space-y-2">
            {saves.map(([k, s]: any) => (
              <div key={k} className="flex items-center gap-3 rounded-lg border border-border bg-background/40 p-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-card text-base">💾</div>
                <div className="min-w-0 flex-1">
                  <b className="text-sm">{s.name}</b>
                  <div className="text-xs text-muted-foreground">{s.date}{k === activeSlot ? ' · jogo atual' : ''}</div>
                </div>
                <Button size="sm" variant="secondary" onClick={() => E.loadFromText(s.data, k)}>Carregar</Button>
                {k !== activeSlot && <Button size="sm" variant="ghost" className="text-red2 hover:text-red2" onClick={() => { if (confirm(`Excluir o save de ${s.name} (${s.date})? Isto não pode ser desfeito.`)) E.deleteSave(k) }}>Excluir</Button>}
              </div>
            ))}
          </div>
        ) : <p className="text-sm text-muted-foreground">Nenhum save local ainda.</p>}
      </Panel>
    </>
  )
}
