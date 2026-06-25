import { sheltersApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Modal, FormField, Input, DataTable,
  PageShell, AlertError, ModalFooter,
} from '../components/UI.jsx'

export default function SheltersPage() {
  const crud = useCrud(sheltersApi, 'ID приюта')

  const columns = [
    { key: 'ID приюта',          label: 'ID' },
    { key: 'Название приюта',    label: 'Название' },
    { key: 'Юридический адрес',  label: 'Юр. адрес' },
    { key: 'Телефон приюта',     label: 'Телефон' },
    { key: 'Электронная почта приюта', label: 'Email' },
    { key: 'Фамилия директора',  label: 'Директор' },
  ]

  const FIELDS = [
    ['Название приюта',          'Название'],
    ['Юридический адрес',        'Юридический адрес'],
    ['Фактический адрес',        'Фактический адрес'],
    ['Телефон приюта',           'Телефон'],
    ['Электронная почта приюта', 'Email'],
    ['Фамилия директора',        'Фамилия директора'],
    ['Имя директора',            'Имя директора'],
    ['Отчество директора',       'Отчество директора'],
  ]

  const f = crud.form
  const c = crud.change

  return (
    <PageShell title="Приюты" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />
      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        onDelete={row => crud.remove(row, `приют "${row['Название приюта']}"`)}
        loading={crud.loading}
      />
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать приют' : 'Добавить приют'}>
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
