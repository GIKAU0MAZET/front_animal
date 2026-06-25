import { vaccinationsApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Badge, Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

const STATUS_COLOR = { 'Выполнено': 'green', 'Запланировано': 'blue', 'Просрочено': 'red' }

export default function VaccinationsPage() {
  const crud = useCrud(vaccinationsApi, 'ID вакцинации')

  const columns = [
    { key: 'ID вакцинации',      label: 'ID' },
    { key: 'ID карты',           label: 'ID карты' },
    { key: 'Название вакцинации',label: 'Вакцина' },
    { key: 'Дата_план',          label: 'Дата план', render: v => v ? String(v).slice(0,10) : '—' },
    { key: 'Дата проведения',    label: 'Дата факт', render: v => v ? String(v).slice(0,10) : '—' },
    {
      key: 'Статус', label: 'Статус',
      render: v => v ? <Badge color={STATUS_COLOR[v] || 'gray'}>{v}</Badge> : '—',
    },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Вакцинации" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `вакцинацию №${row['ID вакцинации']}`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать вакцинацию' : 'Добавить вакцинацию'}>
        <FormGrid>
          <FormField label="ID карты">
            <Input type="number" value={f['ID карты']||''} onChange={e => c('ID карты', e.target.value)} />
          </FormField>
          <FormField label="Название вакцины">
            <Input value={f['Название вакцинации']||''} onChange={e => c('Название вакцинации', e.target.value)} />
          </FormField>
          <FormField label="Дата план">
            <Input type="date" value={f['Дата_план']||''} onChange={e => c('Дата_план', e.target.value)} />
          </FormField>
          <FormField label="Дата проведения">
            <Input type="date" value={f['Дата проведения']||''} onChange={e => c('Дата проведения', e.target.value)} />
          </FormField>
        </FormGrid>
        <FormField label="Статус">
          <Select value={f['Статус']||''} onChange={e => c('Статус', e.target.value)}>
            <option value="">— Выберите —</option>
            <option>Запланировано</option>
            <option>Выполнено</option>
            <option>Просрочено</option>
          </Select>
        </FormField>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
