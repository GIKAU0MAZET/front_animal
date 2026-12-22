import { useState, useEffect } from 'react'
import { feedingApi, animalsApi, feedsApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

export default function FeedingPage({ role }) {
  const crud = useCrud(feedingApi, 'ID приема корма')
  const [animals, setAnimals] = useState([])
  const [feeds,   setFeeds]   = useState([])
  const [search,  setSearch]  = useState('')

  // Волонтёр может добавлять, директор — редактировать
  const canAdd    = ['volunteer', 'admin'].includes(role)
  const canEdit   = ['director', 'admin'].includes(role)
  const canDelete = ['director', 'admin'].includes(role)

  useEffect(() => {
    Promise.all([animalsApi.getAll(), feedsApi.getAll()])
      .then(([a, f]) => {
        setAnimals(Array.isArray(a) ? a : [])
        setFeeds  (Array.isArray(f) ? f : [])
      })
      .catch(() => {})
  }, [])

  const filtered = crud.rows.filter(r =>
    [r['Кличка питомца'], r['Наименование корма'], r['Дата кормления']]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  )

  const columns = [
    { key: 'ID приема корма',   label: 'ID' },
    {
      key: 'Кличка питомца', label: 'Питомец',
      render: (v, row) => v
        ? <span style={{ fontWeight: 500 }}>{v}</span>
        : <span style={{ color: '#aaa' }}>ID {row['ID питомца']}</span>,
    },
    {
      key: 'Наименование корма', label: 'Корм',
      render: (v, row) => v || `ID ${row['ID корма']}`,
    },
    {
      key: 'Использовано корма', label: 'Количество (кг)',
      render: v => v ? `${v} кг` : '—',
    },
    {
      key: 'Дата кормления', label: 'Дата кормления',
      render: v => v ? String(v).slice(0, 10) : '—',
    },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Кормление питомцев" onAdd={canAdd ? crud.openAdd : null}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />

      {/* Поиск */}
      <div style={{ padding: '12px 16px', borderBottom: '0.5px solid #f0f0f0' }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по кличке, корму, дате..."
          style={{
            width: '100%', maxWidth: 360, padding: '7px 12px',
            border: '0.5px solid #d0d0d0', borderRadius: 6,
            fontSize: 13, background: '#fafafa', outline: 'none',
          }}
        />
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `запись о кормлении №${row['ID приема корма']}`)}
        loading={crud.loading}
        canEdit={canEdit}
        canDelete={canDelete}
      />

      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать кормление' : 'Добавить кормление'}>
        <FormGrid>
          <FormField label="Питомец">
            <Select
              value={f['ID питомца'] || ''}
              onChange={e => c('ID питомца', e.target.value)}
              disabled={crud.modal === 'edit'}
            >
              <option value="">— Выберите питомца —</option>
              {animals.map(a => (
                <option key={a['ID питомца']} value={a['ID питомца']}>
                  {a['Кличка питомца']} ({a['Вид']})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Корм">
            <Select
              value={f['ID корма'] || ''}
              onChange={e => c('ID корма', e.target.value)}
              disabled={crud.modal === 'edit'}
            >
              <option value="">— Выберите корм —</option>
              {feeds.map(fd => (
                <option key={fd['ID корма']} value={fd['ID корма']}>
                  {fd['Наименование корма']} ({fd['Тип корма']})
                </option>
              ))}
            </Select>
          </FormField>

          <FormField label="Использовано корма (кг)">
            <Input
              type="number" step="0.01" min="0"
              value={f['Использовано корма'] || ''}
              onChange={e => c('Использовано корма', e.target.value)}
            />
          </FormField>

          <FormField label="Дата кормления">
            <Input
              type="date"
              value={f['Дата кормления'] ? String(f['Дата кормления']).slice(0, 10) : ''}
              onChange={e => c('Дата кормления', e.target.value)}
            />
          </FormField>
        </FormGrid>

        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
