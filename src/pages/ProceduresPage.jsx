import { proceduresApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Badge, Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

const STATUS_COLOR = { 'Выполнено': 'green', 'Запланировано': 'blue', 'Просрочено': 'red' }

export default function ProceduresPage() {
  const crud = useCrud(proceduresApi, 'ID процедуры')

  const columns = [
    { key: 'ID процедуры',       label: 'ID' },
    { key: 'ID карты',           label: 'ID карты' },
    { key: 'ID питомца',         label: 'Питомец ID' },
    { key: 'Название процедуры', label: 'Процедура' },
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
    <PageShell title="Медицинские процедуры" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `процедуру №${row['ID процедуры']}`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать процедуру' : 'Добавить процедуру'}>
        <FormGrid>
          <FormField label="ID карты">
            <Input type="number" value={f['ID карты']||''} onChange={e => c('ID карты', e.target.value)} />
          </FormField>
          <FormField label="ID питомца">
            <Input type="number" value={f['ID питомца']||''} onChange={e => c('ID питомца', e.target.value)} />
          </FormField>
          <FormField label="Дата план">
            <Input type="date" value={f['Дата_план']||''} onChange={e => c('Дата_план', e.target.value)} />
          </FormField>
          <FormField label="Дата проведения">
            <Input type="date" value={f['Дата проведения']||''} onChange={e => c('Дата проведения', e.target.value)} />
          </FormField>
        </FormGrid>
        <FormField label="Название процедуры">
          <Input value={f['Название процедуры']||''} onChange={e => c('Название процедуры', e.target.value)} />
        </FormField>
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
