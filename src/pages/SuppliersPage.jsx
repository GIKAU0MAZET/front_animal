import { useState } from 'react'
import { suppliersApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, DataTable,
  PageShell, SearchBar, AlertError, ModalFooter,
} from '../components/UI.jsx'

export default function SuppliersPage() {
  const crud = useCrud(suppliersApi, 'ID поставщика')
  const [search, setSearch] = useState('')

  const filtered = crud.rows.filter(r =>
    [r['Наименование поставщика'], r['ФИО директора'], r['Email поставщика']]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'ID поставщика',          label: 'ID' },
    { key: 'Наименование поставщика', label: 'Наименование' },
    { key: 'Телефон поставщика',      label: 'Телефон' },
    { key: 'Email поставщика',        label: 'Email' },
    { key: 'ФИО директора',           label: 'Директор' },
  ]

  const FIELDS = [
    ['Наименование поставщика', 'Наименование'],
    ['Юридический адрес',       'Юридический адрес'],
    ['Фактический адрес',       'Фактический адрес'],
    ['Телефон поставщика',      'Телефон'],
    ['Email поставщика',        'Email'],
    ['ФИО директора',           'ФИО директора'],
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Поставщики" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <SearchBar value={search} onChange={setSearch} placeholder="Поиск по наименованию, директору..." />
      <DataTable
        columns={columns}
        rows={filtered}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `поставщика "${row['Наименование поставщика']}"`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать поставщика' : 'Добавить поставщика'}>
        {FIELDS.map(([k, l]) => (
          <FormField key={k} label={l}>
            <Input value={f[k]||''} onChange={e => c(k, e.target.value)} />
          </FormField>
        ))}
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
