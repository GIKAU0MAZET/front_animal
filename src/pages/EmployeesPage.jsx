import { useState } from 'react'
import { employeesApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Badge, Modal, FormField, Input, Select, DataTable,
  PageShell, SearchBar, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

const STATUS_COLOR = { 'Работает': 'green', 'В отпуске': 'amber', 'Уволен': 'gray' }

export default function EmployeesPage() {
  const crud = useCrud(employeesApi, 'Табельный номер')
  const [search, setSearch] = useState('')

  const filtered = crud.rows.filter(r =>
    [r['Фамилия'], r['Имя'], r['Отчество'], r['Должность']]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'Табельный номер',   label: 'Таб. №' },
    { key: 'Фамилия сотрудника',           label: 'Фамилия' },
    { key: 'Имя сотрудника',               label: 'Имя' },
    { key: 'Отчество сотрудника',          label: 'Отчество' },
    { key: 'Должность',         label: 'Должность' },
    { key: 'Контактный телефон',label: 'Телефон' },
    { key: 'Дата начала работы',label: 'Работает с', render: v => v ? String(v).slice(0,10) : '—' },
    {
      key: 'Статус', label: 'Статус',
      render: v => v ? <Badge color={STATUS_COLOR[v] || 'gray'}>{v}</Badge> : '—',
    },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Сотрудники" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <SearchBar value={search} onChange={setSearch} placeholder="Поиск по ФИО, должности..." />
      <DataTable
        columns={columns}
        rows={filtered}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `сотрудника "${row['Фамилия']} ${row['Имя']}"`)}
        loading={crud.loading}
      />

      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать сотрудника' : 'Добавить сотрудника'}>
        <FormGrid>
          {[['Фамилия','Фамилия'],['Имя','Имя'],['Отчество','Отчество'],['Должность','Должность'],
            ['Контактный телефон','Телефон'],['ID приюта','ID приюта']].map(([k,l]) => (
            <FormField key={k} label={l}>
              <Input value={f[k]||''} onChange={e => c(k, e.target.value)} />
            </FormField>
          ))}
          <FormField label="Дата рождения">
            <Input type="date" value={f['Дата рождения']||''} onChange={e => c('Дата рождения', e.target.value)} />
          </FormField>
          <FormField label="Дата начала работы">
            <Input type="date" value={f['Дата начала работы']||''} onChange={e => c('Дата начала работы', e.target.value)} />
          </FormField>
        </FormGrid>
        <FormField label="Статус">
          <Select value={f['Статус']||''} onChange={e => c('Статус', e.target.value)}>
            <option value="">— Выберите —</option>
            <option>Работает</option>
            <option>В отпуске</option>
            <option>Уволен</option>
          </Select>
        </FormField>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
