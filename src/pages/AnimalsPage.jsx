import { useState } from "react";
import { animalsApi } from "../api/index.js";
import { useCrud } from "../components/useCrud.js";
import {
  Modal, FormField, Input, Select,
  PageShell, AlertError, FormGrid, ModalFooter,
} from "../components/UI.jsx";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (v) => v ? String(v).slice(0, 10) : '—'

const daysInShelter = (arrivalDate) => {
  if (!arrivalDate) return 0
  const diff = new Date() - new Date(arrivalDate)
  return Math.floor(diff / (1000 * 60 * 60 * 24))
}

const ageText = (birthDate) => {
  if (!birthDate) return null
  const years = Math.floor((new Date() - new Date(birthDate)) / (365.25 * 24 * 3600 * 1000))
  if (years === 0) return 'до 1 года'
  return `${years} ${years === 1 ? 'год' : years < 5 ? 'года' : 'лет'}`
}

const STATUS_CFG = {
  'В приюте':  { color: '#3B6D11', bg: '#EAF3DE', dot: '#52A824' },
  'Усыновлён': { color: '#185FA5', bg: '#E6F1FB', dot: '#2A7FD4' },
  'В заявке':  { color: '#854F0B', bg: '#FAEEDA', dot: '#E8870A' },
  'На лечении':{ color: '#993C1D', bg: '#FAECE7', dot: '#D4531F' },
  'Карантин':  { color: '#534AB7', bg: '#EEEDFE', dot: '#7B72E0' },
}

const SPECIES_ICON = { 'Собака': '🐕', 'Кошка': '🐈', 'Кролик': '🐇', 'Птица': '🦜' }

// ─── Карточка питомца ─────────────────────────────────────────────────────────
const AnimalCard = ({ animal, onEdit, canEdit }) => {
  const days   = daysInShelter(animal['Дата поступления'])
  const status = animal['Статус'] || ''
  const cfg    = STATUS_CFG[status] || { color: '#555', bg: '#f5f5f5', dot: '#aaa' }
  const icon   = SPECIES_ICON[animal['Вид']] || '🐾'
  const inShelter = status === 'В приюте'

  return (
    <div style={{
      background: '#fff',
      border: '0.5px solid #e8e8e8',
      borderRadius: 12,
      overflow: 'hidden',
      transition: 'box-shadow .15s, transform .15s',
      cursor: canEdit ? 'pointer' : 'default',
      opacity: inShelter ? 1 : 0.75,
    }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.transform = 'none'
      }}
      onClick={() => canEdit && onEdit(animal)}
    >
      {/* Фото */}
      <div style={{
        height: 180, background: '#f7f8fa',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        position: 'relative', overflow: 'hidden',
      }}>
        {animal['Фото'] ? (
          <img
            src={animal['Фото']}
            alt={animal['Кличка питомца']}
            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
            onError={e => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
          />
        ) : null}
        <div style={{
          display: animal['Фото'] ? 'none' : 'flex',
          alignItems: 'center', justifyContent: 'center',
          fontSize: 56, width: '100%', height: '100%',
          background: 'linear-gradient(135deg, #f0faf6, #e8f5ff)',
        }}>
          {icon}
        </div>

        {/* Бейдж статуса */}
        <div style={{
          position: 'absolute', top: 10, right: 10,
          background: cfg.bg, color: cfg.color,
          fontSize: 11, fontWeight: 600,
          padding: '3px 10px', borderRadius: 20,
          display: 'flex', alignItems: 'center', gap: 4,
        }}>
          <div style={{ width: 5, height: 5, borderRadius: '50%', background: cfg.dot }} />
          {status || 'Неизвестно'}
        </div>

        {/* Дней в приюте — только для тех кто в приюте */}
        {inShelter && days > 0 && (
          <div style={{
            position: 'absolute', top: 10, left: 10,
            background: days > 180 ? '#FCEBEB' : days > 60 ? '#FAEEDA' : 'rgba(0,0,0,0.45)',
            color: days > 180 ? '#A32D2D' : days > 60 ? '#854F0B' : '#fff',
            fontSize: 11, fontWeight: 600,
            padding: '3px 9px', borderRadius: 20,
          }}>
            {days > 365
              ? `${Math.floor(days/365)} г. в приюте`
              : days > 30
              ? `${Math.floor(days/30)} мес.`
              : `${days} дн.`}
          </div>
        )}
      </div>

      {/* Инфо */}
      <div style={{ padding: '12px 14px 14px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 4 }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: '#111' }}>
            {animal['Кличка питомца'] || 'Без клички'}
          </div>
          <div style={{ fontSize: 11, color: '#aaa' }}>
            {animal['Пол'] === 'Мужской' ? '♂' : animal['Пол'] === 'Женский' ? '♀' : ''}
          </div>
        </div>

        <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>
          {[animal['Вид'], animal['Порода']].filter(Boolean).join(' · ') || 'Вид не указан'}
        </div>

        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
          {ageText(animal['Дата рождения']) && (
            <span style={{
              fontSize: 11, background: '#f5f5f5', color: '#555',
              padding: '2px 8px', borderRadius: 10,
            }}>
              🎂 {ageText(animal['Дата рождения'])}
            </span>
          )}
          {animal['Дата поступления'] && (
            <span style={{
              fontSize: 11, background: '#f5f5f5', color: '#555',
              padding: '2px 8px', borderRadius: 10,
            }}>
              📅 {fmt(animal['Дата поступления'])}
            </span>
          )}
        </div>

        {canEdit && (
          <div style={{
            marginTop: 10, fontSize: 11, color: '#1D9E75',
            textAlign: 'right', opacity: 0.6,
          }}>
            Нажмите для редактирования
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Блок с заголовком ────────────────────────────────────────────────────────
const Section = ({ title, count, color = '#111', children, defaultOpen = true }) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div style={{ marginBottom: 32 }}>
      <div
        style={{
          display: 'flex', alignItems: 'center', gap: 10,
          marginBottom: 16, cursor: 'pointer', userSelect: 'none',
        }}
        onClick={() => setOpen(o => !o)}
      >
        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color }}>{title}</h3>
        <span style={{
          background: color + '20', color,
          fontSize: 12, fontWeight: 600,
          padding: '2px 10px', borderRadius: 20,
        }}>{count}</span>
        <span style={{ marginLeft: 'auto', color: '#aaa', fontSize: 18, lineHeight: 1 }}>
          {open ? '▾' : '▸'}
        </span>
      </div>
      {open && children}
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ГЛАВНАЯ СТРАНИЦА
// ═══════════════════════════════════════════════════════════════════════════════
export default function AnimalsPage({ role }) {
  const crud = useCrud(animalsApi, 'ID питомца')
  const [search, setSearch] = useState('')
  const [viewMode, setViewMode] = useState('cards') // 'cards' | 'table'

  const canAdd    = ['admin'].includes(role)
  const canEdit   = ['admin', 'director'].includes(role)
  const canDelete = ['director'].includes(role)

  const isRestricted = ['vet', 'volunteer'].includes(role)

  const allRows = isRestricted
    ? crud.rows.filter(r => r['Статус'] === 'В приюте')
    : crud.rows

  const filtered = allRows.filter(r =>
    [r['Кличка питомца'], r['Порода'], r['Вид'], r['Статус']]
      .join(' ').toLowerCase().includes(search.toLowerCase())
  )

  // Блок 1: в приюте — сортируем по убыванию дней (дольше всех — первые)
  const inShelter = filtered
    .filter(r => r['Статус'] === 'В приюте')
    .sort((a, b) => daysInShelter(b['Дата поступления']) - daysInShelter(a['Дата поступления']))

  // Блок 2: остальные
  const others = filtered.filter(r => r['Статус'] !== 'В приюте')

  const f = crud.form
  const c = crud.change

  const Grid = ({ items }) => (
    <div style={{
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))',
      gap: 16,
    }}>
      {items.map(a => (
        <AnimalCard
          key={a['ID питомца']}
          animal={a}
          onEdit={crud.openEdit}
          canEdit={canEdit}
        />
      ))}
    </div>
  )

  return (
    <div>
      {/* Шапка */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Питомцы</h2>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {/* Переключатель вид */}
          <div style={{
            display: 'flex', border: '0.5px solid #e0e0e0',
            borderRadius: 6, overflow: 'hidden',
          }}>
            {[['cards','⊞ Карточки'],['table','≡ Список']].map(([mode, label]) => (
              <button key={mode} onClick={() => setViewMode(mode)} style={{
                padding: '6px 14px', fontSize: 12, border: 'none', cursor: 'pointer',
                background: viewMode === mode ? '#1D9E75' : '#fff',
                color: viewMode === mode ? '#fff' : '#555',
                fontWeight: viewMode === mode ? 600 : 400,
              }}>{label}</button>
            ))}
          </div>
          {canAdd && (
            <button onClick={crud.openAdd} style={{
              padding: '7px 16px', borderRadius: 6, fontSize: 13, fontWeight: 500,
              background: '#1D9E75', color: '#fff', border: 'none', cursor: 'pointer',
            }}>+ Добавить</button>
          )}
        </div>
      </div>

      <AlertError message={crud.error} onClose={() => crud.setError('')} />

      {/* Поиск */}
      <div style={{ marginBottom: 20 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Поиск по кличке, виду, породе, статусу..."
          style={{
            width: '100%', maxWidth: 400, padding: '8px 14px',
            border: '0.5px solid #d0d0d0', borderRadius: 6,
            fontSize: 13, background: '#fff', outline: 'none',
          }}
        />
      </div>

      {crud.loading ? (
        <div style={{ textAlign: 'center', padding: 48, color: '#aaa' }}>Загрузка...</div>
      ) : filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: 56, color: '#bbb', background: '#fff', borderRadius: 10, border: '0.5px solid #e8e8e8' }}>
          Питомцы не найдены
        </div>
      ) : viewMode === 'cards' ? (
        <>
          {inShelter.length > 0 && (
            <Section title="🏠 В приюте" count={inShelter.length} color="#0F6E56">
              <Grid items={inShelter} />
            </Section>
          )}
          {others.length > 0 && (
            <Section title="📋 Забрали" count={others.length} color="#666" defaultOpen={!isRestricted}>
              <Grid items={others} />
            </Section>
          )}
        </>
      ) : (
        // Табличный вид
        <div style={{ background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10, overflow: 'hidden' }}>
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
              <thead>
                <tr style={{ background: '#fafafa' }}>
                  {['ID','Кличка','Вид','Порода','Пол','Возраст','Поступил','Дней в приюте','Статус',''].map(h => (
                    <th key={h} style={{
                      textAlign: 'left', padding: '9px 14px',
                      borderBottom: '0.5px solid #e8e8e8',
                      color: '#888', fontWeight: 500, fontSize: 12, whiteSpace: 'nowrap',
                    }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[...inShelter, ...others].map((row, i) => {
                  const days = daysInShelter(row['Дата поступления'])
                  const cfg  = STATUS_CFG[row['Статус']] || { color: '#555', bg: '#f5f5f5', dot: '#aaa' }
                  return (
                    <tr key={i}
                      style={{ background: i % 2 === 0 ? '#fff' : '#fafafa' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f0faf6'}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#fafafa'}
                    >
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', color: '#aaa', fontSize: 12 }}>{row['ID питомца']}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', fontWeight: 600 }}>{row['Кличка питомца']}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>{row['Вид']}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', color: '#666' }}>{row['Порода'] || '—'}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>{row['Пол'] || '—'}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', color: '#666' }}>{ageText(row['Дата рождения']) || '—'}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', color: '#666' }}>{fmt(row['Дата поступления'])}</td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        {row['Статус'] === 'В приюте' ? (
                          <span style={{ color: days > 180 ? '#A32D2D' : days > 60 ? '#854F0B' : '#3B6D11', fontWeight: 500 }}>
                            {days} дн.
                          </span>
                        ) : '—'}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        <span style={{
                          background: cfg.bg, color: cfg.color,
                          fontSize: 11, fontWeight: 500,
                          padding: '2px 10px', borderRadius: 20,
                        }}>{row['Статус'] || '—'}</span>
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        {canEdit && (
                          <button onClick={() => crud.openEdit(row)} style={{
                            padding: '4px 12px', borderRadius: 6, fontSize: 12,
                            background: '#f5f5f5', border: '0.5px solid #d0d0d0',
                            cursor: 'pointer', color: '#333',
                          }}>Изменить</button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Модалка */}
      <Modal open={!!crud.modal} onClose={crud.close}
        title={crud.modal === 'edit' ? 'Редактировать питомца' : 'Добавить питомца'}>
        <FormGrid>
          <FormField label="Кличка">
            <Input value={f['Кличка питомца'] || ''} onChange={e => c('Кличка питомца', e.target.value)} />
          </FormField>
          <FormField label="Вид">
            <Select value={f['Вид'] || ''} onChange={e => c('Вид', e.target.value)}>
              <option value="">— Выберите —</option>
              <option>Собака</option><option>Кошка</option>
              <option>Кролик</option><option>Птица</option><option>Другое</option>
            </Select>
          </FormField>
          <FormField label="Порода">
            <Input value={f['Порода'] || ''} onChange={e => c('Порода', e.target.value)} />
          </FormField>
          <FormField label="Пол">
            <Select value={f['Пол'] || ''} onChange={e => c('Пол', e.target.value)}>
              <option value="">— Выберите —</option>
              <option>Мужской</option><option>Женский</option>
            </Select>
          </FormField>
          <FormField label="Дата рождения">
            <Input type="date" value={f['Дата рождения'] || ''} onChange={e => c('Дата рождения', e.target.value)} />
          </FormField>
          <FormField label="Дата поступления">
            <Input type="date" value={f['Дата поступления'] || ''} onChange={e => c('Дата поступления', e.target.value)} />
          </FormField>
        </FormGrid>
        <FormField label="Статус">
          <Select value={f['Статус'] || ''} onChange={e => c('Статус', e.target.value)}>
            <option value="">— Выберите —</option>
            <option>В приюте</option><option>Усыновлён</option>
            <option>В заявке</option><option>На лечении</option><option>Карантин</option>
          </Select>
        </FormField>
        <FormField label="ID приюта">
          <Input type="number" value={f['ID приюта'] || ''} onChange={e => c('ID приюта', e.target.value)} />
        </FormField>
        <FormField label="Фото (URL)">
          <Input value={f['Фото'] || ''} onChange={e => c('Фото', e.target.value)} placeholder="https://..." />
        </FormField>
        <ModalFooter onClose={crud.close} onSave={crud.save} saving={crud.saving} />
      </Modal>
    </div>
  )
}
