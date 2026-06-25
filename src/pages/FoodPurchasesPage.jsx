import { foodPurchasesApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

export default function FoodPurchasesPage() {
  const crud = useCrud(foodPurchasesApi, 'Код поставки')

  const columns = [
    { key: 'Код поставки',  label: 'Код' },
    { key: 'ID поставщика', label: 'Поставщик ID' },
    { key: 'ID корма',      label: 'Корм ID' },
    { key: 'ID приюта',     label: 'Приют ID' },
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
          <FormField label="ID поставщика">
            <Input type="number" value={f['ID поставщика']||''} onChange={e => c('ID поставщика', e.target.value)} />
          </FormField>
          <FormField label="ID корма">
            <Input type="number" value={f['ID корма']||''} onChange={e => c('ID корма', e.target.value)} />
          </FormField>
          <FormField label="ID приюта">
            <Input type="number" value={f['ID приюта']||''} onChange={e => c('ID приюта', e.target.value)} />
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
          <FormField label="Срок годности" style={{ gridColumn: 'span 2' }}>
            <Input type="date" value={f['Срок годности']||''} onChange={e => c('Срок годности', e.target.value)} />
          </FormField>
        </FormGrid>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </PageShell>
  )
}
