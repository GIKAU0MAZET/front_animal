import { useEffect, useState } from 'react'
import { requestsApi, animalsApi, adoptersApi } from '../api/index.js'
import { useCrud } from '../components/useCrud.js'
import {
  Badge, Modal, FormField, Input, Select, DataTable,
  PageShell, AlertError, FormGrid, ModalFooter,
} from '../components/UI.jsx'

const STATUS_COLOR = {
  'Новая': 'blue',
  'На рассмотрении': 'amber',
  'Одобрена': 'green',
  'Отклонена': 'red',
}

export default function RequestsPage() {
  const crud = useCrud(requestsApi, 'Номер заявки')

  const [animals, setAnimals] = useState([])
  const [adopters, setAdopters] = useState([])

  useEffect(() => {
    animalsApi.getAll().then(data =>
      setAnimals(Array.isArray(data) ? data : [])
    )

    adoptersApi.getAll().then(data =>
      setAdopters(Array.isArray(data) ? data : [])
    )
  }, [])

  const f = crud.form
  const c = crud.change

  const selectedAnimal = animals.find(
    a => a['ID питомца'] === Number(f['ID питомца'])
  )

  const adopterOptions = adopters

  const columns = [
    { key: 'Номер заявки', label: '№ заявки' },
    {
      key: 'Статус заявки',
      label: 'Статус',
      render: v => v ? <Badge color={STATUS_COLOR[v] || 'gray'}>{v}</Badge> : '—',
    },
    {
      key: 'Дата подачи',
      label: 'Дата подачи',
      render: v => v ? String(v).slice(0, 10) : '—',
    },
    {
      key: 'Питомец',
      label: 'Питомец',
      render: (_, row) => {
        const a = animals.find(x => x['ID питомца'] === row['ID питомца'])
        return a ? a['Кличка питомца'] : '—'
      }
    },
    {
      key: 'Усыновитель',
      label: 'Усыновитель',
      render: (_, row) => {
        const a = adopters.find(x => x['ID усыновителя'] === row['ID усыновителя'])
        return a
          ? `${a['Фамилия усыновителя']} ${a['Имя усыновителя']}`
          : '—'
      }
    },
  ]

  const openAdd = () => {
    crud.openAdd()
    crud.change('Дата подачи', new Date().toISOString().slice(0, 10))
    crud.change('Статус заявки', 'Новая')
  }

  const save = async () => {
    const payload = {
      "ID питомца": Number(f["ID питомца"]),
      "ID усыновителя": Number(f["ID усыновителя"]),
      "Дата подачи": f["Дата подачи"] || new Date().toISOString().slice(0, 10),
      "Статус заявки": f["Статус заявки"] || "Новая",
    }

    await crud.save(payload)
  }

  return (
    <PageShell title="Заявки на усыновление" onAdd={openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError('')} />

      <DataTable
        columns={columns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        loading={crud.loading}
      />

      <Modal
        open={!!crud.modal}
        onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать заявку' : 'Новая заявка'}
      >
        <FormGrid>

          {/* ПИТОМЕЦ */}
          <FormField label="Питомец">
            <Select
              value={f['ID питомца'] || ''}
              onChange={e => c('ID питомца', e.target.value)}
            >
              <option value="">— Выберите питомца —</option>
              {animals
                .filter(a => a['Статус'] === 'В приюте')
                .map(a => (
                  <option key={a['ID питомца']} value={a['ID питомца']}>
                    {a['Кличка питомца']} ({a['Вид']})
                  </option>
                ))}
            </Select>
          </FormField>

          {/* УСЫНОВИТЕЛЬ */}
          <FormField label="Усыновитель">
            <Select
              value={f['ID усыновителя'] || ''}
              onChange={e => c('ID усыновителя', e.target.value)}
            >
              <option value="">— Выберите усыновителя —</option>
              {adopters.map(a => (
                <option key={a['ID усыновителя']} value={a['ID усыновителя']}>
                  {a['Фамилия усыновителя']} {a['Имя усыновителя']}
                </option>
              ))}
            </Select>
          </FormField>

          {/* ДАТА (readonly логика) */}
          <FormField label="Дата подачи">
            <Input
              type="date"
              value={f['Дата подачи'] || ''}
              onChange={e => c('Дата подачи', e.target.value)}
            />
          </FormField>

        </FormGrid>

        {/* СТАТУС */}
        <FormField label="Статус заявки">
          <Select
            value={f['Статус заявки'] || ''}
            onChange={e => c('Статус заявки', e.target.value)}
          >
            <option value="Новая">Новая</option>
            <option value="На рассмотрении">На рассмотрении</option>
            <option value="Одобрена">Одобрена</option>
            <option value="Отклонена">Отклонена</option>
          </Select>
        </FormField>

        {/* ID приюта показываем только если нужно (или скрываем полностью) */}
        {selectedAnimal && (
          <div style={{ fontSize: 12, color: '#666', marginTop: 8 }}>
            Приют: ID {selectedAnimal['ID приюта']}
          </div>
        )}

        <ModalFooter
          onClose={crud.close}
          onSave={save}
          saving={crud.saving}
        />
      </Modal>
    </PageShell>
  )
}