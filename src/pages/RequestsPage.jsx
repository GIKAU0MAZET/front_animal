import { requestsApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Badge, Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

const STATUS_COLOR = {
  'Новая':           'blue',
  'На рассмотрении': 'amber',
  'Одобрена':        'green',
  'Отклонена':       'red',
}

export default function RequestsPage() {
  const crud = useCrud(requestsApi, 'Номер заявки')

  const columns = [
    { key: 'Номер заявки',   label: '№ заявки' },
    {
      key: 'Статус заявки', label: 'Статус',
      render: v => v ? <Badge color={STATUS_COLOR[v] || 'gray'}>{v}</Badge> : '—',
    },
    { key: 'Дата подачи',   label: 'Дата подачи', render: v => v ? String(v).slice(0,10) : '—' },
    { key: 'ID питомца',    label: 'Питомец ID' },
    { key: 'ID усыновителя',label: 'Усыновитель ID' },
    { key: 'ID приюта',     label: 'Приют ID' },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Заявки на усыновление" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `заявку №${row['Номер заявки']}`)}
        loading={crud.loading}
      />

      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать заявку' : 'Новая заявка'}>
        <FormGrid>
          <FormField label="ID питомца">
            <Input type="number" value={f['ID питомца']||''} onChange={e => c('ID питомца', e.target.value)} />
          </FormField>
          <FormField label="ID усыновителя">
            <Input type="number" value={f['ID усыновителя']||''} onChange={e => c('ID усыновителя', e.target.value)} />
          </FormField>
          <FormField label="ID приюта">
            <Input type="number" value={f['ID приюта']||''} onChange={e => c('ID приюта', e.target.value)} />
          </FormField>
          <FormField label="Дата подачи">
            <Input type="date" value={f['Дата подачи']||''} onChange={e => c('Дата подачи', e.target.value)} />
          </FormField>
        </FormGrid>
        <FormField label="Статус заявки">
          <Select value={f['Статус заявки']||''} onChange={e => c('Статус заявки', e.target.value)}>
            <option value="">— Выберите —</option>
            <option>Новая</option>
            <option>На рассмотрении</option>
            <option>Одобрена</option>
            <option>Отклонена</option>
          </Select>
        </FormField>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
