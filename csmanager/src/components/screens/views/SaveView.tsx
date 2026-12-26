import { useState } from 'react'
import { E } from '@/store'
import { Panel } from '@/components/game/Panel'
import { PageHeader, TeamPlate, Empty } from '@/components/game/primitives'
import { Modal, ModalBody, ModalFoot } from '@/components/game/Modal'
import { Button } from '@/components/ui/button'
import { Download, Upload } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SaveView() {
  const saves = E.listLocalSaves()
  const activeSlot = E.getState()?.slotName
  const [ask, setAsk] = useState<null | { title: string; text: string; ok: string; run: () => void }>(null)
  function loadFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0]; if (!f) return
    const r = new FileReader(); r.onload = () => E.loadFromText(r.result as string); r.readAsText(f)
  }
  return (
    <>
      <PageHeader title="Saves" subtitle="O jogo salva sozinho no navegador e reabre no seu último ponto"
        help="Gerencie seus saves. O jogo salva sozinho no navegador e reabre no seu último ponto. Aqui você baixa um arquivo .json (backup ou para jogar em outro dispositivo), importa um save e pode começar um novo jogo." />
      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Panel flush title="Saves no navegador">
          {saves.map(([k, s]: any) => {
            const on = k === activeSlot
            return (
              <div key={k} className={cn('flex items-center gap-4 border-t px-4', on ? 'on-team py-5' : 'py-3')}>
                <TeamPlate name={s.name} size={on ? 64 : 44} />
                <div className="min-w-0 flex-1"><div className={cn('truncate font-bold', on ? 'wide text-xl font-black' : 'text-lg')}>{s.name}</div><div className={cn('num text-sm', on ? 'font-medium' : 'text-muted-foreground')}>{s.date}{on && ', jogo atual'}</div></div>
                <Button variant={on ? 'default' : 'secondary'} className={on ? 'bg-ink text-plate' : ''} onClick={() => E.loadFromText(s.data, k)}>Carregar</Button>
                {!on && <Button variant="ghost" className="text-red2 hover:text-red2" onClick={() => setAsk({ title: 'Excluir este save?', text: `Excluir o save de ${s.name} (${s.date})? Isto não pode ser desfeito.`, ok: 'Excluir save', run: () => E.deleteSave(k) })}>Excluir</Button>}
              </div>
            )
          })}
          {!saves.length && <Empty>Nenhum save local ainda.</Empty>}
        </Panel>
        <Panel title="Levar para outro computador">
          <p className="mb-3 text-base text-muted-foreground">Baixe o arquivo para fazer backup permanente ou continuar em outra máquina.</p>
          <div className="flex flex-col gap-2">
            <Button size="lg" onClick={() => E.downloadSave()}><Download />Baixar save (.json)</Button>
            <label className="inline-flex h-12 cursor-pointer items-center justify-center gap-2 rounded-lg bg-raised px-4 text-base font-bold focus-within:outline focus-within:outline-2 focus-within:outline-foreground hover:bg-foreground hover:text-background"><Upload className="h-4 w-4" />Carregar arquivo<input type="file" accept=".json" className="sr-only" onChange={loadFile} /></label>
          </div>
          <div className="mt-5 flex items-center justify-between border-t pt-3"><span className="text-sm text-muted-foreground">Recomeçar do zero</span>
            <Button variant="destructive" onClick={() => setAsk({ title: 'Começar um novo jogo?', text: 'Sua carreira atual continua guardada na lista de saves do navegador.', ok: 'Começar novo jogo', run: () => E.newGameReset() })}>Novo jogo</Button></div>
        </Panel>
      </div>
      {ask && (
        <Modal label={ask.title} width={440} onClose={() => setAsk(null)}>
          <ModalBody><h2 className="text-xl font-bold">{ask.title}</h2><p className="mt-2 text-base text-muted-foreground">{ask.text}</p></ModalBody>
          <ModalFoot><Button variant="destructive" onClick={() => { setAsk(null); ask.run() }}>{ask.ok}</Button><Button variant="ghost" onClick={() => setAsk(null)}>Cancelar</Button></ModalFoot>
        </Modal>
      )}
    </>
  )
}
