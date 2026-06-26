import { useState, useEffect } from 'react'
import { api } from '../api/index.js'

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (v) => v ? String(v).slice(0, 10) : '—'

const Badge = ({ children, color = 'gray' }) => {
  const colors = {
    green:  { bg: '#EAF3DE', text: '#3B6D11' },
    blue:   { bg: '#E6F1FB', text: '#185FA5' },
    amber:  { bg: '#FAEEDA', text: '#854F0B' },
    coral:  { bg: '#FAECE7', text: '#993C1D' },
    gray:   { bg: '#F1EFE8', text: '#5F5E5A' },
  }
  const c = colors[color] || colors.gray
  return (
    <span style={{
      background: c.bg, color: c.text,
      fontSize: 12, fontWeight: 500,
      padding: '2px 10px', borderRadius: 20,
      display: 'inline-block',
    }}>{children}</span>
  )
}

const ANIMAL_STATUS_COLOR = {
  'Доступен': 'green', 'Усыновлён': 'blue',
  'На лечении': 'amber', 'Карантин': 'coral',
}

// ─── Таблица ──────────────────────────────────────────────────────────────────
const ReportTable = ({ columns, rows, emptyText = 'Нет данных' }) => {
  if (!rows.length) return (
    <div style={{ padding: 48, textAlign: 'center', color: '#bbb', fontSize: 14 }}>
      {emptyText}
    </div>
  )
  return (
    <div style={{ overflowX: 'auto' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
        <thead>
          <tr style={{ background: '#fafafa' }}>
            {columns.map(c => (
              <th key={c.key} style={{
                textAlign: 'left', padding: '9px 14px',
                borderBottom: '0.5px solid #e8e8e8',
                color: '#888', fontWeight: 500, fontSize: 12, whiteSpace: 'nowrap',
              }}>{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}
              style={{ background: i % 2 === 0 ? '#fff' : '#fafafa' }}
              onMouseEnter={e => e.currentTarget.style.background = '#f0faf6'}
              onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#fafafa'}
            >
              {columns.map(c => (
                <td key={c.key} style={{
                  padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', color: '#222',
                }}>
                  {c.render ? c.render(row[c.key], row) : (row[c.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// ─── Карточка статистики ──────────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color = '#1D9E75' }) => (
  <div style={{
    background: '#fff', border: '0.5px solid #e8e8e8',
    borderRadius: 10, padding: '16px 20px',
    display: 'flex', alignItems: 'center', gap: 14,
  }}>
    <div style={{
      width: 44, height: 44, borderRadius: 10,
      background: color + '18',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20,
    }}>{icon}</div>
    <div>
      <div style={{ fontSize: 24, fontWeight: 700, color: '#111', lineHeight: 1.1 }}>{value}</div>
      <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{label}</div>
    </div>
  </div>
)

// ═══════════════════════════════════════════════════════════════════════════════
// ОТЧЁТ 1: Питомцы по виду
// ═══════════════════════════════════════════════════════════════════════════════
const ReportBySpecies = () => {
  const [animals, setAnimals]   = useState([])
  const [species, setSpecies]   = useState('')
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    api.get('/animals')
      .then(d => setAnimals(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false))
  }, [])

  const allSpecies = [...new Set(animals.map(a => a['Вид']).filter(Boolean))].sort()

  const filtered = species
    ? animals.filter(a => a['Вид'] === species)
    : animals

  // Статистика по виду
  const stats = allSpecies.map(s => ({
    вид: s,
    всего: animals.filter(a => a['Вид'] === s).length,
    доступно: animals.filter(a => a['Вид'] === s && a['Статус'] === 'Доступен').length,
    усыновлено: animals.filter(a => a['Вид'] === s && a['Статус'] === 'Усыновлён').length,
    лечение: animals.filter(a => a['Вид'] === s && a['Статус'] === 'На лечении').length,
  }))

  const columns = [
    { key: 'ID питомца',       label: 'ID' },
    { key: 'Кличка питомца',   label: 'Кличка' },
    { key: 'Вид',              label: 'Вид' },
    { key: 'Порода',           label: 'Порода' },
    { key: 'Пол',              label: 'Пол' },
    { key: 'Дата рождения',    label: 'Дата рождения', render: v => fmt(v) },
    { key: 'Дата поступления', label: 'Поступил',      render: v => fmt(v) },
    { key: 'Статус', label: 'Статус',
      render: v => v ? <Badge color={ANIMAL_STATUS_COLOR[v] || 'gray'}>{v}</Badge> : '—' },
  ]

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>Загрузка...</div>

  return (
    <div>
      {/* Сводная таблица по видам */}
      <div style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: '#333', marginBottom: 12 }}>
          Сводка по видам
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 20 }}>
          {stats.map(s => (
            <div key={s.вид} style={{
              background: '#fff', border: '0.5px solid #e8e8e8',
              borderRadius: 10, padding: '14px 16px', cursor: 'pointer',
              borderLeft: species === s.вид ? '3px solid #1D9E75' : '3px solid transparent',
            }} onClick={() => setSpecies(species === s.вид ? '' : s.вид)}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#111' }}>{s.вид}</div>
              <div style={{ fontSize: 12, color: '#888', marginTop: 4 }}>Всего: {s.всего}</div>
              <div style={{ fontSize: 12, color: '#3B6D11' }}>Доступно: {s.доступно}</div>
              <div style={{ fontSize: 12, color: '#185FA5' }}>Усыновлено: {s.усыновлено}</div>
              {s.лечение > 0 && <div style={{ fontSize: 12, color: '#854F0B' }}>На лечении: {s.лечение}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Фильтр */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
        padding: '12px 16px', background: '#fff',
        border: '0.5px solid #e8e8e8', borderRadius: 10,
      }}>
        <span style={{ fontSize: 13, color: '#666' }}>Фильтр по виду:</span>
        <select
          value={species}
          onChange={e => setSpecies(e.target.value)}
          style={{
            padding: '6px 10px', border: '0.5px solid #d0d0d0',
            borderRadius: 6, fontSize: 13, background: '#fff',
          }}
        >
          <option value="">Все виды ({animals.length})</option>
          {allSpecies.map(s => (
            <option key={s} value={s}>{s} ({animals.filter(a => a['Вид'] === s).length})</option>
          ))}
        </select>
        {species && (
          <button onClick={() => setSpecies('')} style={{
            background: 'none', border: 'none', cursor: 'pointer',
            color: '#999', fontSize: 18, lineHeight: 1,
          }}>×</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#888' }}>
          Показано: <b>{filtered.length}</b>
        </span>
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10, overflow: 'hidden' }}>
        <ReportTable columns={columns} rows={filtered} emptyText="Нет питомцев данного вида" />
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ОТЧЁТ 2: Усыновлённые за период
// ═══════════════════════════════════════════════════════════════════════════════
const ReportAdoptions = () => {
  const [requests, setRequests] = useState([])
  const [animals,  setAnimals]  = useState([])
  const [adopters, setAdopters] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo,   setDateTo]   = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/requests'),
      api.get('/animals'),
      api.get('/adopters'),
    ]).then(([r, a, ad]) => {
      setRequests(Array.isArray(r)  ? r  : [])
      setAnimals (Array.isArray(a)  ? a  : [])
      setAdopters(Array.isArray(ad) ? ad : [])
    }).finally(() => setLoading(false))
  }, [])

  // Только одобренные заявки
  const adopted = requests.filter(r => r['Статус заявки'] === 'Одобрена')

  const filtered = adopted.filter(r => {
    const d = r['Дата подачи'] ? new Date(r['Дата подачи']) : null
    if (!d) return true
    if (dateFrom && d < new Date(dateFrom)) return false
    if (dateTo   && d > new Date(dateTo))   return false
    return true
  })

  // Обогащаем данными животного и усыновителя
  const enriched = filtered.map(r => {
    const animal  = animals.find(a => a['ID питомца']     === r['ID питомца'])
    const adopter = adopters.find(a => a['ID усыновителя'] === r['ID усыновителя'])
    return {
      '№ заявки':      r['Номер заявки'],
      'Дата':          r['Дата подачи'],
      'Кличка':        animal?.['Кличка питомца'] || `ID ${r['ID питомца']}`,
      'Вид':           animal?.['Вид'] || '—',
      'Порода':        animal?.['Порода'] || '—',
      'Усыновитель':   adopter
        ? `${adopter['Фамилия'] || ''} ${adopter['Имя'] || ''}`.trim()
        : `ID ${r['ID усыновителя']}`,
      'Телефон':       adopter?.['Контактный телефон'] || '—',
    }
  })

  const columns = [
    { key: '№ заявки',    label: '№ заявки' },
    { key: 'Дата',        label: 'Дата',       render: v => fmt(v) },
    { key: 'Кличка',      label: 'Питомец' },
    { key: 'Вид',         label: 'Вид' },
    { key: 'Порода',      label: 'Порода' },
    { key: 'Усыновитель', label: 'Усыновитель' },
    { key: 'Телефон',     label: 'Телефон' },
  ]

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>Загрузка...</div>

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard label="Всего усыновлений" value={adopted.length}   icon="🏠" color="#1D9E75" />
        <StatCard label="За выбранный период" value={filtered.length} icon="📅" color="#185FA5" />
        <StatCard label="Всего заявок"        value={requests.length} icon="📄" color="#854F0B" />
      </div>

      {/* Фильтр по датам */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
        padding: '12px 16px', background: '#fff',
        border: '0.5px solid #e8e8e8', borderRadius: 10, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 13, color: '#666' }}>Период:</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontSize: 12, color: '#888' }}>с</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ padding: '6px 10px', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 13 }} />
          <label style={{ fontSize: 12, color: '#888' }}>по</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            style={{ padding: '6px 10px', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 13 }} />
        </div>
        {(dateFrom || dateTo) && (
          <button onClick={() => { setDateFrom(''); setDateTo('') }} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#999', fontSize: 13,
          }}>Сбросить</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#888' }}>
          Найдено: <b>{filtered.length}</b>
        </span>
      </div>

      <div style={{ background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10, overflow: 'hidden' }}>
        <ReportTable columns={columns} rows={enriched} emptyText="Нет усыновлений за выбранный период" />
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ОТЧЁТ 3: Остаток корма
// ═══════════════════════════════════════════════════════════════════════════════
const ReportFeedRemainder = () => {
  const [purchases, setPurchases] = useState([])
  const [feeding,   setFeeding]   = useState([])
  const [loading,   setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([
      api.get('/food-purchases'),
      api.get('/feeding').catch(() => []),
    ]).then(([p, f]) => {
      setPurchases(Array.isArray(p) ? p : [])
      setFeeding  (Array.isArray(f) ? f : [])
    }).finally(() => setLoading(false))
  }, [])

  // Группируем закупки по названию корма
  const feedMap = {}
  purchases.forEach(p => {
    const name = p['Наименование корма'] || `Корм ID ${p['ID корма']}`
    if (!feedMap[name]) feedMap[name] = { name, purchased: 0, entries: [] }
    feedMap[name].purchased += parseFloat(p['Вес'] || 0)
    feedMap[name].entries.push(p)
  })

  // Считаем использованное из питания
  const usedMap = {}
  feeding.forEach(f => {
    const name = f['Наименование корма'] || `Корм ID ${f['ID корма']}`
    usedMap[name] = (usedMap[name] || 0) + parseFloat(f['Использовано корма'] || 0)
  })

  const rows = Object.values(feedMap).map(f => ({
    'Корм':         f.name,
    'Закуплено кг': f.purchased.toFixed(2),
    'Использовано кг': (usedMap[f.name] || 0).toFixed(2),
    'Остаток кг':   Math.max(0, f.purchased - (usedMap[f.name] || 0)).toFixed(2),
    '_остаток':     Math.max(0, f.purchased - (usedMap[f.name] || 0)),
  })).sort((a, b) => b['_остаток'] - a['_остаток'])

  const totalPurchased = rows.reduce((s, r) => s + parseFloat(r['Закуплено кг']), 0)
  const totalUsed      = rows.reduce((s, r) => s + parseFloat(r['Использовано кг']), 0)
  const totalLeft      = rows.reduce((s, r) => s + parseFloat(r['Остаток кг']), 0)

  const columns = [
    { key: 'Корм',            label: 'Наименование корма' },
    { key: 'Закуплено кг',    label: 'Закуплено (кг)' },
    { key: 'Использовано кг', label: 'Использовано (кг)' },
    {
      key: 'Остаток кг', label: 'Остаток (кг)',
      render: (v, row) => {
        const pct = parseFloat(row['Закуплено кг']) > 0
          ? (parseFloat(v) / parseFloat(row['Закуплено кг'])) * 100
          : 0
        const color = pct > 50 ? '#3B6D11' : pct > 20 ? '#854F0B' : '#A32D2D'
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 600, color, minWidth: 50 }}>{v}</span>
            <div style={{ flex: 1, height: 6, background: '#f0f0f0', borderRadius: 3, minWidth: 80 }}>
              <div style={{
                width: `${Math.min(100, pct)}%`, height: '100%',
                background: color, borderRadius: 3, transition: 'width .3s',
              }} />
            </div>
            <span style={{ fontSize: 11, color: '#aaa', minWidth: 32 }}>{pct.toFixed(0)}%</span>
          </div>
        )
      },
    },
  ]

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>Загрузка...</div>

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard label="Всего закуплено (кг)" value={totalPurchased.toFixed(1)} icon="📦" color="#1D9E75" />
        <StatCard label="Использовано (кг)"    value={totalUsed.toFixed(1)}      icon="🍽" color="#854F0B" />
        <StatCard label="Остаток (кг)"         value={totalLeft.toFixed(1)}       icon="🥫" color="#185FA5" />
      </div>

      {rows.filter(r => r['_остаток'] < 10 && r['_остаток'] >= 0 && parseFloat(r['Закуплено кг']) > 0).length > 0 && (
        <div style={{
          background: '#FAEEDA', border: '0.5px solid #F0A500',
          borderRadius: 8, padding: '10px 16px', marginBottom: 16,
          fontSize: 13, color: '#854F0B',
        }}>
          ⚠️ Заканчивается (менее 10 кг): {rows.filter(r => r['_остаток'] < 10 && r['_остаток'] >= 0 && parseFloat(r['Закуплено кг']) > 0).map(r => r['Корм']).join(', ')}
        </div>
      )}

      <div style={{ background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10, overflow: 'hidden' }}>
        <ReportTable columns={columns} rows={rows} emptyText="Нет данных о закупках" />
        {rows.length > 0 && (
          <div style={{
            padding: '10px 14px', borderTop: '0.5px solid #f0f0f0',
            background: '#fafafa', fontSize: 12, color: '#888',
            display: 'flex', gap: 24,
          }}>
            <span>Итого закуплено: <b>{totalPurchased.toFixed(2)} кг</b></span>
            <span>Использовано: <b>{totalUsed.toFixed(2)} кг</b></span>
            <span>Остаток: <b style={{ color: '#0F6E56' }}>{totalLeft.toFixed(2)} кг</b></span>
          </div>
        )}
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ГЛАВНАЯ СТРАНИЦА ОТЧЁТОВ
// ═══════════════════════════════════════════════════════════════════════════════
const TABS = [
  { id: 'species',    label: '🐾 По виду питомцев',         component: ReportBySpecies },
  { id: 'adoptions', label: '🏠 Усыновления за период',     component: ReportAdoptions },
  { id: 'feed',      label: '🥫 Остаток корма',             component: ReportFeedRemainder },
]

export default function ReportsPage({ role }) {
  const [tab, setTab] = useState('species')
  const Current = TABS.find(t => t.id === tab)?.component

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 600 }}>Отчёты</h2>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 4, marginBottom: 20,
        background: '#fff', border: '0.5px solid #e8e8e8',
        borderRadius: 10, padding: 6,
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '9px 12px',
            background: tab === t.id ? '#E1F5EE' : 'transparent',
            border: 'none',
            borderRadius: 7,
            cursor: 'pointer', fontSize: 13,
            fontWeight: tab === t.id ? 600 : 400,
            color: tab === t.id ? '#0F6E56' : '#555',
            transition: 'all .15s',
          }}>
            {t.label}
          </button>
        ))}
      </div>

      {Current && <Current role={role} />}
    </div>
  )
}
