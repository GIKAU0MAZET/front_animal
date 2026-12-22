import { useState, useEffect, useRef } from 'react'
import { api } from '../api/index.js'

const fmt = v => v ? String(v).slice(0, 10) : '___________'
const fmtFull = v => v || '___________'

// ─── Вычисляем возраст ────────────────────────────────────────────────────────
const calcAge = (birthDate) => {
  if (!birthDate) return '___'
  const birth = new Date(birthDate)
  const now   = new Date()
  const years = now.getFullYear() - birth.getFullYear()
  const m     = now.getMonth() - birth.getMonth()
  return (m < 0 || (m === 0 && now.getDate() < birth.getDate())) ? years - 1 : years
}

// ─── Номер договора ───────────────────────────────────────────────────────────
const contractNumber = (requestId) =>
  `ДУ-${String(requestId).padStart(4, '0')}-${new Date().getFullYear()}`

// ═══════════════════════════════════════════════════════════════════════════════
// Печатная форма договора
// ═══════════════════════════════════════════════════════════════════════════════
const ContractView = ({ data, onClose }) => {
  const printRef = useRef()

  const handlePrint = () => {
    const content = printRef.current.innerHTML
    const win = window.open('', '_blank', 'width=900,height=700')
    win.document.write(`
      <!DOCTYPE html>
      <html lang="ru">
      <head>
        <meta charset="UTF-8"/>
        <title>Договор об усыновлении ${contractNumber(data.request['Номер заявки'])}</title>
        <style>
          * { box-sizing: border-box; margin: 0; padding: 0; }
          body { font-family: 'Times New Roman', serif; font-size: 14px; color: #000; padding: 40px 60px; }
          h2 { text-align: center; font-size: 18px; margin-bottom: 6px; }
          .subtitle { text-align: center; font-size: 13px; margin-bottom: 24px; color: #444; }
          .meta { display: flex; justify-content: space-between; margin-bottom: 24px; font-size: 13px; }
          p { margin-bottom: 10px; line-height: 1.7; text-align: justify; }
          .section { margin: 18px 0 8px; font-weight: bold; font-size: 14px; }
          .underline { border-bottom: 1px solid #000; display: inline-block; min-width: 200px; }
          table { width: 100%; border-collapse: collapse; margin: 12px 0; font-size: 13px; }
          td, th { border: 1px solid #666; padding: 6px 10px; }
          th { background: #f0f0f0; font-weight: bold; text-align: left; }
          .signatures { display: flex; justify-content: space-between; margin-top: 48px; }
          .sig-block { width: 45%; }
          .sig-line { border-top: 1px solid #000; margin-top: 40px; padding-top: 4px; font-size: 12px; }
          @media print { body { padding: 20px 40px; } }
        </style>
      </head>
      <body>${content}</body>
      </html>
    `)
    win.document.close()
    win.focus()
    setTimeout(() => { win.print(); }, 300)
  }

  const { request, animal, adopter, shelter } = data
  const num  = contractNumber(request['Номер заявки'])
  const date = fmt(request['Дата подачи']) !== '___________'
    ? fmt(request['Дата подачи'])
    : fmt(new Date().toISOString())

  const directorFIO = [
    shelter?.['Фамилия директора'],
    shelter?.['Имя директора'],
    shelter?.['Отчество директора'],
  ].filter(Boolean).join(' ') || '___________'

  const adopterFIO = [
    adopter?.['Фамилия усыновителя'],
    adopter?.['Имя усыновителя'],
    adopter?.['Отчество усыновителя'],
  ].filter(Boolean).join(' ') || '___________'

  return (
    <div style={{
      position: 'fixed', inset: 0,
      background: 'rgba(0,0,0,0.5)',
      display: 'flex', alignItems: 'flex-start',
      justifyContent: 'center',
      zIndex: 2000, overflowY: 'auto', padding: '32px 16px',
    }}>
      <div style={{
        background: '#fff', borderRadius: 12,
        width: 820, maxWidth: '100%',
        boxShadow: '0 8px 40px rgba(0,0,0,0.2)',
      }}>
        {/* Toolbar */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 22px', borderBottom: '0.5px solid #e8e8e8',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
          borderRadius: '12px 12px 0 0',
        }}>
          <div style={{ fontSize: 15, fontWeight: 600 }}>
            Договор об усыновлении № {num}
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button onClick={handlePrint} style={{
              padding: '7px 18px', borderRadius: 6, fontSize: 13, fontWeight: 600,
              background: '#1D9E75', color: '#fff', border: 'none', cursor: 'pointer',
            }}>
              🖨 Печать / PDF
            </button>
            <button onClick={onClose} style={{
              padding: '7px 14px', borderRadius: 6, fontSize: 13,
              background: '#f5f5f5', border: '0.5px solid #d0d0d0', cursor: 'pointer',
            }}>
              Закрыть
            </button>
          </div>
        </div>

        {/* Contract body */}
        <div ref={printRef} style={{ padding: '36px 52px', fontFamily: "'Times New Roman', serif", fontSize: 14, lineHeight: 1.7, color: '#000' }}>
          <h2 style={{ textAlign: 'center', fontSize: 18, marginBottom: 6 }}>
            ДОГОВОР ОБ УСЫНОВЛЕНИИ ЖИВОТНОГО
          </h2>
          <div style={{ textAlign: 'center', fontSize: 13, marginBottom: 24, color: '#444' }}>
            № {num}
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, fontSize: 13 }}>
            <span>г. {shelter?.['Фактический адрес']?.split(',')[0] || 'Губаха'}</span>
            <span>«{date.slice(8,10)}» {monthName(date)} {date.slice(0,4)} г.</span>
          </div>

          <p>
            Приют для животных <b>«{fmtFull(shelter?.['Название приюта'])}»</b>, расположенный
            по адресу: <b>{fmtFull(shelter?.['Фактический адрес'])}</b>,
            телефон: <b>{fmtFull(shelter?.['Телефон приюта'])}</b>,
            в лице директора <b>{directorFIO}</b>, именуемый в дальнейшем «Приют»,
            с одной стороны, и
          </p>

          <p>
            <b>{adopterFIO}</b>, дата рождения: <b>{fmt(adopter?.['Дата рождения'])}</b>,
            адрес проживания: <b>{fmtFull(adopter?.['Адрес проживания'])}</b>,
            контактный телефон: <b>{fmtFull(adopter?.['Контактный телефон'])}</b>,
            именуемый(-ая) в дальнейшем «Усыновитель», с другой стороны,
            заключили настоящий договор о нижеследующем:
          </p>

          <div style={{ fontWeight: 'bold', margin: '18px 0 8px' }}>1. ПРЕДМЕТ ДОГОВОРА</div>

          <p>
            1.1. Приют передаёт, а Усыновитель принимает в ответственное владение
            животное со следующими характеристиками:
          </p>

          <table style={{ width: '100%', borderCollapse: 'collapse', margin: '12px 0', fontSize: 13 }}>
            <tbody>
              {[
                ['Кличка', animal?.['Кличка питомца']],
                ['Вид',    animal?.['Вид']],
                ['Порода', animal?.['Порода']],
                ['Пол',    animal?.['Пол']],
                ['Возраст',`${calcAge(animal?.['Дата рождения'])} лет`],
                ['Дата поступления в приют', fmt(animal?.['Дата поступления'])],
              ].map(([k, v]) => (
                <tr key={k}>
                  <td style={{ border: '1px solid #aaa', padding: '6px 10px', width: '40%', background: '#fafafa', fontWeight: 500 }}>{k}</td>
                  <td style={{ border: '1px solid #aaa', padding: '6px 10px' }}>{v || '___________'}</td>
                </tr>
              ))}
            </tbody>
          </table>

          <div style={{ fontWeight: 'bold', margin: '18px 0 8px' }}>2. ОБЯЗАТЕЛЬСТВА УСЫНОВИТЕЛЯ</div>

          <p>2.1. Усыновитель обязуется:</p>
          <p style={{ paddingLeft: 24 }}>— обеспечить животному надлежащий уход, кормление и условия содержания;</p>
          <p style={{ paddingLeft: 24 }}>— своевременно проводить вакцинацию и ветеринарные осмотры;</p>
          <p style={{ paddingLeft: 24 }}>— не передавать животное третьим лицам без уведомления Приюта;</p>
          <p style={{ paddingLeft: 24 }}>— при невозможности дальнейшего содержания — вернуть животное в Приют;</p>
          <p style={{ paddingLeft: 24 }}>— предоставлять Приюту информацию о состоянии животного по запросу.</p>

          <div style={{ fontWeight: 'bold', margin: '18px 0 8px' }}>3. ОБЯЗАТЕЛЬСТВА ПРИЮТА</div>

          <p>3.1. Приют обязуется:</p>
          <p style={{ paddingLeft: 24 }}>— передать животное в удовлетворительном состоянии здоровья;</p>
          <p style={{ paddingLeft: 24 }}>— предоставить информацию о прививках и медицинской истории животного;</p>
          <p style={{ paddingLeft: 24 }}>— оказывать консультационную поддержку по вопросам содержания.</p>

          <div style={{ fontWeight: 'bold', margin: '18px 0 8px' }}>4. СРОК ДЕЙСТВИЯ ДОГОВОРА</div>

          <p>
            4.1. Настоящий договор вступает в силу с момента подписания и действует бессрочно.
          </p>
          <p>
            4.2. Договор может быть расторгнут по взаимному согласию сторон или в случае
            нарушения Усыновителем обязательств, предусмотренных разделом 2.
          </p>

          <div style={{ fontWeight: 'bold', margin: '18px 0 8px' }}>5. РЕКВИЗИТЫ И ПОДПИСИ СТОРОН</div>

          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 40, gap: 40 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', marginBottom: 8 }}>ПРИЮТ:</div>
              <div style={{ fontSize: 13, lineHeight: 2 }}>
                <div>{fmtFull(shelter?.['Название приюта'])}</div>
                <div>Адрес: {fmtFull(shelter?.['Фактический адрес'])}</div>
                <div>Тел.: {fmtFull(shelter?.['Телефон приюта'])}</div>
                <div>Email: {fmtFull(shelter?.['Электронная почта приюта'])}</div>
              </div>
              <div style={{ borderTop: '1px solid #000', marginTop: 40, paddingTop: 4, fontSize: 12 }}>
                {directorFIO} / подпись
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 'bold', marginBottom: 8 }}>УСЫНОВИТЕЛЬ:</div>
              <div style={{ fontSize: 13, lineHeight: 2 }}>
                <div>{adopterFIO}</div>
                <div>Адрес: {fmtFull(adopter?.['Адрес проживания'])}</div>
                <div>Тел.: {fmtFull(adopter?.['Контактный телефон'])}</div>
                <div>Дата рождения: {fmt(adopter?.['Дата рождения'])}</div>
              </div>
              <div style={{ borderTop: '1px solid #000', marginTop: 40, paddingTop: 4, fontSize: 12 }}>
                {adopterFIO} / подпись
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

// Название месяца
function monthName(dateStr) {
  const months = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря']
  const d = new Date(dateStr)
  return isNaN(d) ? '______' : months[d.getMonth()]
}

// ═══════════════════════════════════════════════════════════════════════════════
// Главная страница договоров
// ═══════════════════════════════════════════════════════════════════════════════
export default function ContractsPage({ role }) {
  const [requests, setRequests] = useState([])
  const [animals,  setAnimals]  = useState([])
  const [adopters, setAdopters] = useState([])
  const [shelters, setShelters] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [selected, setSelected] = useState(null)  // { request, animal, adopter, shelter }
  const [search,   setSearch]   = useState('')

  useEffect(() => {
    Promise.all([
      api.get('/requests'),
      api.get('/animals'),
      api.get('/adopters'),
      api.get('/shelters'),
    ]).then(([r, a, ad, s]) => {
      setRequests(Array.isArray(r)  ? r  : [])
      setAnimals (Array.isArray(a)  ? a  : [])
      setAdopters(Array.isArray(ad) ? ad : [])
      setShelters(Array.isArray(s)  ? s  : [])
    }).finally(() => setLoading(false))
  }, [])

  // Только одобренные заявки
  const approved = requests.filter(r => r['Статус заявки'] === 'Одобрена')

  const enriched = approved.map(r => {
    const animal  = animals.find(a => a['ID питомца']      === r['ID питомца'])
    const adopter = adopters.find(a => a['ID усыновителя'] === r['ID усыновителя'])
    const shelter = shelters.find(s => s['ID приюта']      === r['ID приюта'])
    return { request: r, animal, adopter, shelter }
  })

  const filtered = enriched.filter(({ request, animal, adopter }) => {
    const q = search.toLowerCase()
    return [
      String(request['Номер заявки']),
      animal?.['Кличка питомца'],
      adopter?.['Фамилия усыновителя'],
      adopter?.['Имя усыновителя'],
    ].join(' ').toLowerCase().includes(q)
  })

  const openContract = (item) => setSelected(item)

  if (loading) return (
    <div style={{ padding: 48, textAlign: 'center', color: '#aaa' }}>Загрузка...</div>
  )

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>Договоры об усыновлении</h2>
        <div style={{
          background: '#E1F5EE', color: '#0F6E56',
          padding: '4px 14px', borderRadius: 20, fontSize: 13, fontWeight: 500,
        }}>
          Одобренных заявок: {approved.length}
        </div>
      </div>

      {approved.length === 0 ? (
        <div style={{
          background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10,
          padding: 48, textAlign: 'center', color: '#bbb', fontSize: 14,
        }}>
          Нет одобренных заявок. Договоры формируются только по заявкам со статусом «Одобрена».
        </div>
      ) : (
        <>
          <div style={{
            background: '#fff', border: '0.5px solid #e8e8e8',
            borderRadius: 10, overflow: 'hidden',
          }}>
            {/* Поиск */}
            <div style={{ padding: '12px 16px', borderBottom: '0.5px solid #f0f0f0' }}>
              <input
                value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Поиск по номеру заявки, кличке, фамилии усыновителя..."
                style={{
                  width: '100%', maxWidth: 400, padding: '7px 12px',
                  border: '0.5px solid #d0d0d0', borderRadius: 6,
                  fontSize: 13, background: '#fafafa',
                }}
              />
            </div>

            {/* Таблица */}
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                <thead>
                  <tr style={{ background: '#fafafa' }}>
                    {['№ договора','№ заявки','Дата','Питомец','Вид','Усыновитель','Телефон',''].map(h => (
                      <th key={h} style={{
                        textAlign: 'left', padding: '9px 14px',
                        borderBottom: '0.5px solid #e8e8e8',
                        color: '#888', fontWeight: 500, fontSize: 12, whiteSpace: 'nowrap',
                      }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filtered.map(({ request: r, animal: a, adopter: ad, shelter: s }, i) => (
                    <tr key={i}
                      style={{ background: i % 2 === 0 ? '#fff' : '#fafafa' }}
                      onMouseEnter={e => e.currentTarget.style.background = '#f0faf6'}
                      onMouseLeave={e => e.currentTarget.style.background = i % 2 === 0 ? '#fff' : '#fafafa'}
                    >
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', fontWeight: 600, color: '#0F6E56' }}>
                        {contractNumber(r['Номер заявки'])}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        №{r['Номер заявки']}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        {fmt(r['Дата подачи'])}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', fontWeight: 500 }}>
                        {a?.['Кличка питомца'] || `ID ${r['ID питомца']}`}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        {a?.['Вид'] || '—'}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        {ad ? `${ad['Фамилия усыновителя'] || ''} ${ad['Имя усыновителя'] || ''}`.trim() : `ID ${r['ID усыновителя']}`}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0', color: '#888' }}>
                        {ad?.['Контактный телефон'] || '—'}
                      </td>
                      <td style={{ padding: '9px 14px', borderBottom: '0.5px solid #f0f0f0' }}>
                        <button
                          onClick={() => openContract({ request: r, animal: a, adopter: ad, shelter: s })}
                          style={{
                            padding: '5px 14px', borderRadius: 6, fontSize: 12, fontWeight: 500,
                            background: '#E1F5EE', border: '0.5px solid #1D9E75',
                            color: '#0F6E56', cursor: 'pointer', whiteSpace: 'nowrap',
                          }}
                        >
                          📄 Открыть договор
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && (
                <div style={{ padding: 32, textAlign: 'center', color: '#bbb', fontSize: 13 }}>
                  Ничего не найдено
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {selected && (
        <ContractView data={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  )
}
