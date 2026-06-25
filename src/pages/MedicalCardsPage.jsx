import { medicalCardsApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

export default function MedicalCardsPage() {
  const crud = useCrud(medicalCardsApi, 'ID карты')

  const columns = [
    { key: 'ID карты',      label: 'ID карты' },
    { key: 'ID питомца',    label: 'Питомец ID' },
    { key: 'Дата создания', label: 'Дата создания', render: v => v ? String(v).slice(0,10) : '—' },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Медицинские карты" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `карту №${row['ID карты']}`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать карту' : 'Создать медкарту'}>
        <FormGrid>
          <FormField label="ID питомца">
            <Input type="number" value={f['ID питомца']||''} onChange={e => c('ID питомца', e.target.value)} />
          </FormField>
          <FormField label="Дата создания">
            <Input type="date" value={f['Дата создания']||''} onChange={e => c('Дата создания', e.target.value)} />
          </FormField>
        </FormGrid>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
