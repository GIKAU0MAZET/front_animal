import { useState } from 'react'
import { adoptersApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, DataTable,
  PageShell, SearchBar, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

export default function AdoptersPage() {
  const crud = useCrud(adoptersApi, 'ID усыновителя')
  const [search, setSearch] = useState('')

  const filtered = crud.rows.filter(r =>
    [r['Фамилия'], r['Имя'], r['Отчество'], r['Контактный телефон']]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'ID усыновителя',   label: 'ID' },
    { key: 'Фамилия усыновителя',          label: 'Фамилия' },
    { key: 'Имя усыновителя',              label: 'Имя' },
    { key: 'Отчество усыновителя',         label: 'Отчество' },
    { key: 'Контактный телефон', label: 'Телефон' },
    { key: 'Адрес проживания', label: 'Адрес' },
    { key: 'Дата рождения',    label: 'Дата рождения', render: v => v ? String(v).slice(0,10) : '—' },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Усыновители" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <SearchBar value={search} onChange={setSearch} placeholder="Поиск по ФИО, телефону..." />
      <DataTable
        columns={columns}
        rows={filtered}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `усыновителя "${row['Фамилия']} ${row['Имя']}"`)}
        loading={crud.loading}
      />

      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать усыновителя' : 'Добавить усыновителя'}>
        <FormGrid>
          {[['Фамилия','Фамилия'],['Имя','Имя'],['Отчество','Отчество'],['Контактный телефон','Телефон']].map(([k,l]) => (
            <FormField key={k} label={l}>
              <Input value={f[k]||''} onChange={e => c(k, e.target.value)} />
            </FormField>
          ))}
        </FormGrid>
        <FormField label="Адрес проживания">
          <Input value={f['Адрес проживания']||''} onChange={e => c('Адрес проживания', e.target.value)} />
        </FormField>
        <FormField label="Дата рождения">
          <Input type="date" value={f['Дата рождения']||''} onChange={e => c('Дата рождения', e.target.value)} />
        </FormField>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
