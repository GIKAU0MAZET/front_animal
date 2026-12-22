import { useState, useEffect } from 'react'
import { foodPurchasesApi, suppliersApi, feedsApi, sheltersApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

export default function FoodPurchasesPage() {
  const crud = useCrud(foodPurchasesApi, 'Код поставки')
  const [suppliers, setSuppliers] = useState([])
  const [feeds,     setFeeds]     = useState([])
  const [shelters,  setShelters]  = useState([])

  useEffect(() => {
    Promise.all([suppliersApi.getAll(), feedsApi.getAll(), sheltersApi.getAll()])
      .then(([s, f, sh]) => {
        setSuppliers(Array.isArray(s)  ? s  : [])
        setFeeds    (Array.isArray(f)  ? f  : [])
        setShelters (Array.isArray(sh) ? sh : [])
      })
      .catch(() => {})
  }, [])

  const columns = [
    { key: 'Код поставки', label: 'Код' },
    {
      key: 'Наименование поставщика', label: 'Поставщик',
      render: (v, row) => v || `ID ${row['ID поставщика']}` || '—',
    },
    {
      key: 'Наименование корма', label: 'Корм',
      render: (v, row) => v || `ID ${row['ID корма']}` || '—',
    },
    {
      key: 'Название приюта', label: 'Приют',
      render: (v, row) => v || `ID ${row['ID приюта']}` || '—',
    },
    { key: 'Вес',           label: 'Вес (кг)' },
    { key: 'Цена за кг',    label: 'Цена/кг' },
    { key: 'Дата закупки',  label: 'Дата закупки',  render: v => v ? String(v).slice(0,10) : '—' },
    { key: 'Срок годности', label: 'Срок годности', render: v => v ? String(v).slice(0,10) : '—' },
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Закупки корма" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `поставку №${row['Код поставки']}`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать поставку' : 'Новая поставка'}>
        <FormGrid>
          <FormField label="Поставщик">
            <Select value={f['ID поставщика']||''} onChange={e => c('ID поставщика', e.target.value)}>
              <option value="">— Выберите поставщика —</option>
              {suppliers.map(s => (
                <option key={s['ID поставщика']} value={s['ID поставщика']}>
                  {s['Наименование поставщика']}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Корм">
            <Select value={f['ID корма']||''} onChange={e => c('ID корма', e.target.value)}>
              <option value="">— Выберите корм —</option>
              {feeds.map(fd => (
                <option key={fd['ID корма']} value={fd['ID корма']}>
                  {fd['Наименование корма']} ({fd['Тип корма']})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Приют">
            <Select value={f['ID приюта']||''} onChange={e => c('ID приюта', e.target.value)}>
              <option value="">— Выберите приют —</option>
              {shelters.map(sh => (
                <option key={sh['ID приюта']} value={sh['ID приюта']}>
                  {sh['Название приюта']}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Вес (кг)">
            <Input type="number" step="0.01" value={f['Вес']||''} onChange={e => c('Вес', e.target.value)} />
          </FormField>
          <FormField label="Цена за кг">
            <Input type="number" step="0.01" value={f['Цена за кг']||''} onChange={e => c('Цена за кг', e.target.value)} />
          </FormField>
          <FormField label="Дата закупки">
            <Input type="date" value={f['Дата закупки']||''} onChange={e => c('Дата закупки', e.target.value)} />
          </FormField>
          <FormField label="Срок годности">
            <Input type="date" value={f['Срок годности']||''} onChange={e => c('Срок годности', e.target.value)} />
          </FormField>
        </FormGrid>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
