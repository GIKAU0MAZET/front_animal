import { feedsApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, ModalFooter,
} from '../components/UI.jsx'

export default function FeedsPage() {
  const crud = useCrud(feedsApi, 'ID корма')

  const columns = [
    { key: 'ID корма',         label: 'ID' },
    { key: 'Тип корма',        label: 'Тип' },
    { key: 'Наименование корма', label: 'Наименование' },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Корма" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `корм "${row['Наименование корма']}"`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать корм' : 'Добавить корм'}>
        <FormField label="Тип корма">
          <Select value={f['Тип корма']||''} onChange={e => c('Тип корма', e.target.value)}>
            <option value="">— Выберите —</option>
            <option>Сухой</option>
            <option>Влажный</option>
            <option>Лакомство</option>
            <option>Специализированный</option>
          </Select>
        </FormField>
        <FormField label="Наименование">
          <Input value={f['Наименование корма']||''} onChange={e => c('Наименование корма', e.target.value)} />
        </FormField>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
