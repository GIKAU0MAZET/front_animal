import { useState, useEffect } from "react";
import { api } from "../api/index.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (v) => (v ? String(v).slice(0, 10) : "—");

const Badge = ({ children, color = "gray" }) => {
  const colors = {
    green: { bg: "#EAF3DE", text: "#3B6D11" },
    blue: { bg: "#E6F1FB", text: "#185FA5" },
    amber: { bg: "#FAEEDA", text: "#854F0B" },
    coral: { bg: "#FAECE7", text: "#993C1D" },
    gray: { bg: "#F1EFE8", text: "#5F5E5A" },
  };
  const c = colors[color] || colors.gray;
  return (
    <span
      style={{
        background: c.bg,
        color: c.text,
        fontSize: 12,
        fontWeight: 500,
        padding: "2px 10px",
        borderRadius: 20,
        display: "inline-block",
      }}
    >
      {children}
    </span>
  );
};

const ANIMAL_STATUS_COLOR = {
  "В приюте": "green",
  "Забрали": "blue",
};

// ─── Функция печати ──────────────────────────────────────────────────────────
const printHtml = (title, htmlContent) => {
  const win = window.open("", "_blank", "width=900,height=700");
  win.document.write(`
    <!DOCTYPE html>
    <html lang="ru">
    <head>
      <meta charset="UTF-8"/>
      <title>${title}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          font-size: 12px;
          padding: 24px;
          color: #000;
        }
        h2 {
          text-align: center;
          margin-bottom: 8px;
        }
        h3 {
          margin-top: 24px;
          margin-bottom: 8px;
        }
        .stats {
          display: flex;
          gap: 24px;
          justify-content: center;
          margin-bottom: 16px;
          flex-wrap: wrap;
        }
        .stat-box {
          border: 1px solid #ccc;
          padding: 8px 14px;
          border-radius: 6px;
          text-align: center;
          min-width: 100px;
        }
        .stat-box .num {
          font-size: 18px;
          font-weight: bold;
          color: #0F6E56;
        }
        .stat-box .label {
          font-size: 10px;
          color: #555;
          margin-top: 2px;
        }
        table {
          width: 100%;
          border-collapse: collapse;
          font-size: 11px;
          margin-top: 8px;
        }
        th, td {
          border: 1px solid #999;
          padding: 6px;
          text-align: left;
          vertical-align: top;
        }
        th {
          background: #f2f2f2;
        }
        tr:nth-child(even) {
          background: #fafafa;
        }
        .warn {
          color: #A32D2D;
          font-size: 11px;
          margin-bottom: 12px;
        }
        @media print {
          body { padding: 10mm; }
        }
      </style>
    </head>
    <body>
      <h2>${title}</h2>
      ${htmlContent}
    </body>
    </html>
  `);
  win.document.close();
  win.focus();
  setTimeout(() => win.print(), 300);
};

// ─── Таблица (UI) ────────────────────────────────────────────────────────────
const ReportTable = ({ columns, rows, emptyText = "Нет данных" }) => {
  if (!rows.length)
    return (
      <div
        style={{
          padding: 48,
          textAlign: "center",
          color: "#bbb",
          fontSize: 14,
        }}
      >
        {emptyText}
      </div>
    );
  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}
      >
        <thead>
          <tr style={{ background: "#fafafa" }}>
            {columns.map((c) => (
              <th
                key={c.key}
                style={{
                  textAlign: "left",
                  padding: "9px 14px",
                  borderBottom: "0.5px solid #e8e8e8",
                  color: "#888",
                  fontWeight: 500,
                  fontSize: 12,
                  whiteSpace: "nowrap",
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr
              key={i}
              style={{ background: i % 2 === 0 ? "#fff" : "#fafafa" }}
              onMouseEnter={(e) =>
                (e.currentTarget.style.background = "#f0faf6")
              }
              onMouseLeave={(e) =>
                (e.currentTarget.style.background =
                  i % 2 === 0 ? "#fff" : "#fafafa")
              }
            >
              {columns.map((c) => (
                <td
                  key={c.key}
                  style={{
                    padding: "9px 14px",
                    borderBottom: "0.5px solid #f0f0f0",
                    color: "#222",
                  }}
                >
                  {c.render ? c.render(row[c.key], row) : (row[c.key] ?? "—")}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ─── Карточка статистики (UI) ────────────────────────────────────────────────
const StatCard = ({ label, value, icon, color = "#1D9E75" }) => (
  <div
    style={{
      background: "#fff",
      border: "0.5px solid #e8e8e8",
      borderRadius: 10,
      padding: "16px 20px",
      display: "flex",
      alignItems: "center",
      gap: 14,
    }}
  >
    <div
      style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        background: color + "18",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 20,
      }}
    >
      {icon}
    </div>
    <div>
      <div
        style={{
          fontSize: 24,
          fontWeight: 700,
          color: "#111",
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{label}</div>
    </div>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// ОТЧЁТ 1: Питомцы по виду
// ═══════════════════════════════════════════════════════════════════════════════
// Замени компонент ReportBySpecies в ReportsPage.jsx на этот

const ReportBySpecies = () => {
  const [animals,  setAnimals]  = useState([])
  const [species,  setSpecies]  = useState('')
  const [statusFilter, setStatusFilter] = useState('') // '' | 'В приюте' | 'Забрали'
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo,   setDateTo]   = useState('')
  const [loading,  setLoading]  = useState(true)

  useEffect(() => {
    api.get('/animals')
      .then(d => setAnimals(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false))
  }, [])

  const allSpecies = [...new Set(animals.map(a => a['Вид']).filter(Boolean))].sort()

  // Фильтрация
  const filtered = animals.filter(a => {
    if (species && a['Вид'] !== species) return false
    if (statusFilter && a['Статус'] !== statusFilter) return false
    const d = a['Дата поступления'] ? new Date(a['Дата поступления']) : null
    if (d) {
      if (dateFrom && d < new Date(dateFrom)) return false
      if (dateTo   && d > new Date(dateTo))   return false
    }
    return true
  })

  // Сводка по видам (с учётом фильтра дат и статуса, но без фильтра вида)
  const stats = allSpecies.map(s => {
    const bySpecies = animals.filter(a => {
      if (a['Вид'] !== s) return false
      if (statusFilter && a['Статус'] !== statusFilter) return false
      const d = a['Дата поступления'] ? new Date(a['Дата поступления']) : null
      if (d) {
        if (dateFrom && d < new Date(dateFrom)) return false
        if (dateTo   && d > new Date(dateTo))   return false
      }
      return true
    })
    return {
      вид:        s,
      всего:      bySpecies.length,
      вПриюте:    bySpecies.filter(a => a['Статус'] === 'В приюте').length,
      усыновлено: bySpecies.filter(a => a['Статус'] === 'Забрали').length,
    }
  }).filter(s => s.всего > 0)

  const columns = [
    { key: 'ID питомца',      label: 'ID' },
    { key: 'Кличка питомца',  label: 'Кличка' },
    { key: 'Вид',             label: 'Вид' },
    { key: 'Порода',          label: 'Порода' },
    { key: 'Пол',             label: 'Пол' },
    { key: 'Дата рождения',   label: 'Дата рождения',   render: v => fmt(v) },
    { key: 'Дата поступления',label: 'Поступил',         render: v => fmt(v) },
    {
      key: 'Статус', label: 'Статус',
      render: v => v ? <Badge color={ANIMAL_STATUS_COLOR[v] || 'gray'}>{v}</Badge> : '—',
    },
  ]

  const handlePrint = () => {
    let html = ''
    if (species || statusFilter || dateFrom || dateTo) {
      const parts = []
      if (species)      parts.push(`Вид: ${species}`)
      if (statusFilter) parts.push(`Статус: ${statusFilter}`)
      if (dateFrom || dateTo) parts.push(`Поступил: с ${dateFrom||'...'} по ${dateTo||'...'}`)
      html += `<p style="text-align:center; color:#555; margin-bottom:12px;">${parts.join(' · ')}</p>`
    }
    html += `<h3>Сводка по видам</h3><div class="stats">`
    stats.forEach(s => {
      html += `<div class="stat-box">
        <div class="num">${s.вид}</div>
        <div class="label">Всего: ${s.всего} | В приюте: ${s.вПриюте} | Усыновлено: ${s.усыновлено}</div>
      </div>`
    })
    html += `</div><h3>Питомцы (${filtered.length})</h3>`
    html += `<table><thead><tr>${columns.map(c => `<th>${c.label}</th>`).join('')}</tr></thead><tbody>`
    filtered.forEach(row => {
      html += `<tr>${columns.map(c => {
        if (c.key === 'Статус') return `<td>${row[c.key] || '—'}</td>`
        const v = c.render ? c.render(row[c.key], row) : (row[c.key] ?? '—')
        return `<td>${typeof v === 'string' || typeof v === 'number' ? v : v?.props?.children ?? '—'}</td>`
      }).join('')}</tr>`
    })
    html += `</tbody></table>`
    printHtml('Отчёт: Питомцы по виду', html)
  }

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>Загрузка...</div>

  return (
    <div>
      {/* Кнопка печати */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button onClick={handlePrint} style={{
          padding: '8px 12px', border: '1px solid #ddd',
          background: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 13,
        }}>🖨 Печать</button>
      </div>

      {/* Быстрые фильтры по статусу */}
      <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap' }}>
        {[
          { label: 'Все питомцы',  value: '',         color: '#555',   bg: '#f5f5f5',   border: '#d0d0d0' },
          { label: '🏠 В приюте', value: 'В приюте', color: '#3B6D11', bg: '#EAF3DE',  border: '#3B6D11' },
          { label: '💙 Усыновлены', value: 'Забрали', color: '#185FA5', bg: '#E6F1FB', border: '#185FA5' },
        ].map(btn => (
          <button key={btn.value} onClick={() => setStatusFilter(btn.value)} style={{
            padding: '7px 16px', borderRadius: 20, fontSize: 13, fontWeight: 500,
            cursor: 'pointer',
            background: statusFilter === btn.value ? btn.bg : '#fff',
            color: statusFilter === btn.value ? btn.color : '#666',
            border: `0.5px solid ${statusFilter === btn.value ? btn.border : '#e0e0e0'}`,
          }}>{btn.label} ({animals.filter(a => btn.value ? a['Статус'] === btn.value : true).length})</button>
        ))}
      </div>

      {/* Сводка по видам */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#333', marginBottom: 10 }}>Сводка по видам</div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 12, marginBottom: 16 }}>
          {stats.map(s => (
            <div key={s.вид} onClick={() => setSpecies(species === s.вид ? '' : s.вид)} style={{
              background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10,
              padding: '14px 16px', cursor: 'pointer',
              borderLeft: species === s.вид ? '3px solid #1D9E75' : '3px solid transparent',
            }}>
              <div style={{ fontSize: 15, fontWeight: 700, color: '#111' }}>{s.вид}</div>
              <div style={{ fontSize: 12, color: '#888',    marginTop: 4  }}>Всего: {s.всего}</div>
              <div style={{ fontSize: 12, color: '#3B6D11'               }}>В приюте: {s.вПриюте}</div>
              <div style={{ fontSize: 12, color: '#185FA5'               }}>Усыновлено: {s.усыновлено}</div>
              {s.лечение > 0 && <div style={{ fontSize: 12, color: '#854F0B' }}>На лечении: {s.лечение}</div>}
            </div>
          ))}
        </div>
      </div>

      {/* Фильтры: вид + дата */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
        padding: '12px 16px', background: '#fff',
        border: '0.5px solid #e8e8e8', borderRadius: 10, flexWrap: 'wrap',
      }}>
        {/* Вид */}
        <span style={{ fontSize: 13, color: '#666' }}>Вид:</span>
        <select value={species} onChange={e => setSpecies(e.target.value)} style={{
          padding: '6px 10px', border: '0.5px solid #d0d0d0',
          borderRadius: 6, fontSize: 13, background: '#fff',
        }}>
          <option value="">Все ({animals.length})</option>
          {allSpecies.map(s => (
            <option key={s} value={s}>{s} ({animals.filter(a => a['Вид'] === s).length})</option>
          ))}
        </select>

        {/* Дата поступления */}
        <span style={{ fontSize: 13, color: '#666', marginLeft: 8 }}>Поступил:</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <label style={{ fontSize: 12, color: '#888' }}>с</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ padding: '6px 10px', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 13 }} />
          <label style={{ fontSize: 12, color: '#888' }}>по</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            style={{ padding: '6px 10px', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 13 }} />
        </div>

        {(species || dateFrom || dateTo) && (
          <button onClick={() => { setSpecies(''); setDateFrom(''); setDateTo('') }} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#999', fontSize: 13,
          }}>Сбросить всё</button>
        )}

        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#888' }}>
          Показано: <b>{filtered.length}</b>
        </span>
      </div>

      {/* Таблица */}
      <div style={{ background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10, overflow: 'hidden' }}>
        <ReportTable columns={columns} rows={filtered} emptyText="Нет питомцев по выбранным фильтрам" />
      </div>
    </div>
  )
}

// ═══════════════════════════════════════════════════════════════════════════════
// ОТЧЁТ 2: Усыновлённые за период
// ═══════════════════════════════════════════════════════════════════════════════
const ReportAdoptions = () => {
  const [requests, setRequests] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [adopters, setAdopters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  useEffect(() => {
    Promise.all([
      api.get("/requests"),
      api.get("/animals"),
      api.get("/adopters"),
    ])
      .then(([r, a, ad]) => {
        setRequests(Array.isArray(r) ? r : []);
        setAnimals(Array.isArray(a) ? a : []);
        setAdopters(Array.isArray(ad) ? ad : []);
      })
      .finally(() => setLoading(false));
  }, []);

  const adopted = requests.filter((r) => r["Статус заявки"] === "Одобрена");

  const filtered = adopted.filter((r) => {
    const d = r["Дата подачи"] ? new Date(r["Дата подачи"]) : null;
    if (!d) return true;
    if (dateFrom && d < new Date(dateFrom)) return false;
    if (dateTo && d > new Date(dateTo)) return false;
    return true;
  });

  const enriched = filtered.map((r) => {
    const animal = animals.find((a) => a["ID питомца"] === r["ID питомца"]);
    const adopter = adopters.find(
      (a) => a["ID усыновителя"] === r["ID усыновителя"],
    );
    return {
      "№ заявки": r["Номер заявки"],
      Дата: r["Дата подачи"],
      Кличка: animal?.["Кличка питомца"] || `ID ${r["ID питомца"]}`,
      Вид: animal?.["Вид"] || "—",
      Порода: animal?.["Порода"] || "—",
      Усыновитель: adopter
        ? `${adopter["Фамилия усыновителя"] || ""} ${adopter["Имя усыновителя"] || ""}`.trim()
        : `ID ${r["ID усыновителя"]}`,
      Телефон: adopter?.["Контактный телефон"] || "—",
    };
  });

  const columns = [
    { key: "№ заявки", label: "№ заявки" },
    { key: "Дата", label: "Дата", render: (v) => fmt(v) },
    { key: "Кличка", label: "Питомец" },
    { key: "Вид", label: "Вид" },
    { key: "Порода", label: "Порода" },
    { key: "Усыновитель", label: "Усыновитель" },
    { key: "Телефон", label: "Телефон" },
  ];

  // ── Печать ────────────────────────────────────────────────────────────────
  const handlePrint = () => {
    let html = "";

    // Статистика
    html += `<div class="stats">`;
    html += `<div class="stat-box"><div class="num">${adopted.length}</div><div class="label">Всего усыновлений</div></div>`;
    html += `<div class="stat-box"><div class="num">${filtered.length}</div><div class="label">За период</div></div>`;
    html += `<div class="stat-box"><div class="num">${requests.length}</div><div class="label">Всего заявок</div></div>`;
    html += `</div>`;

    if (dateFrom || dateTo) {
      html += `<p style="text-align:center; color:#555;">Период: с ${dateFrom || "..."} по ${dateTo || "..."}</p>`;
    }

    // Таблица
    html += `<table><thead><tr>`;
    columns.forEach((c) => {
      html += `<th>${c.label}</th>`;
    });
    html += `</tr></thead><tbody>`;

    enriched.forEach((row) => {
      html += `<tr>`;
      columns.forEach((c) => {
        const val = c.render ? c.render(row[c.key], row) : (row[c.key] ?? "—");
        html += `<td>${typeof val === "string" || typeof val === "number" ? val : "—"}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table>`;

    printHtml("Отчёт: Усыновления за период", html);
  };

  if (loading)
    return (
      <div style={{ padding: 40, textAlign: "center", color: "#aaa" }}>
        Загрузка...
      </div>
    );

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "flex-end",
          marginBottom: 12,
        }}
      >
        <button
          onClick={handlePrint}
          style={{
            padding: "8px 12px",
            border: "1px solid #ddd",
            background: "#fff",
            borderRadius: 6,
            cursor: "pointer",
            fontSize: 13,
          }}
        >
          🖨 Печать
        </button>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gap: 12,
          marginBottom: 20,
        }}
      >
        <StatCard
          label="Всего усыновлений"
          value={adopted.length}
          icon="🏠"
          color="#1D9E75"
        />
        <StatCard
          label="За выбранный период"
          value={filtered.length}
          icon="📅"
          color="#185FA5"
        />
        <StatCard
          label="Всего заявок"
          value={requests.length}
          icon="📄"
          color="#854F0B"
        />
      </div>

      {/* Фильтр по датам */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 12,
          marginBottom: 16,
          padding: "12px 16px",
          background: "#fff",
          border: "0.5px solid #e8e8e8",
          borderRadius: 10,
          flexWrap: "wrap",
        }}
      >
        <span style={{ fontSize: 13, color: "#666" }}>Период:</span>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <label style={{ fontSize: 12, color: "#888" }}>с</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            style={{
              padding: "6px 10px",
              border: "0.5px solid #d0d0d0",
              borderRadius: 6,
              fontSize: 13,
            }}
          />
          <label style={{ fontSize: 12, color: "#888" }}>по</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            style={{
              padding: "6px 10px",
              border: "0.5px solid #d0d0d0",
              borderRadius: 6,
              fontSize: 13,
            }}
          />
        </div>
        {(dateFrom || dateTo) && (
          <button
            onClick={() => {
              setDateFrom("");
              setDateTo("");
            }}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#999",
              fontSize: 13,
            }}
          >
            Сбросить
          </button>
        )}
        <span style={{ marginLeft: "auto", fontSize: 13, color: "#888" }}>
          Найдено: <b>{filtered.length}</b>
        </span>
      </div>

      <div
        style={{
          background: "#fff",
          border: "0.5px solid #e8e8e8",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        <ReportTable
          columns={columns}
          rows={enriched}
          emptyText="Нет усыновлений за выбранный период"
        />
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ОТЧЁТ 3: Остаток корма
// ═══════════════════════════════════════════════════════════════════════════════
const ReportFeedRemainder = () => {
  const [purchases, setPurchases] = useState([]);
  const [feeding,   setFeeding]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [dateFrom,  setDateFrom]  = useState('');
  const [dateTo,    setDateTo]    = useState('');

  useEffect(() => {
    Promise.all([
      api.get('/food-purchases'),
      api.get('/feeding').catch(() => []),
    ])
      .then(([p, f]) => {
        setPurchases(Array.isArray(p) ? p : []);
        setFeeding  (Array.isArray(f) ? f : []);
      })
      .finally(() => setLoading(false));
  }, []);

  // Фильтруем закупки по дате
  const filteredPurchases = purchases.filter(p => {
    const d = p['Дата закупки'] ? new Date(p['Дата закупки']) : null;
    if (!d) return true;
    if (dateFrom && d < new Date(dateFrom)) return false;
    if (dateTo   && d > new Date(dateTo))   return false;
    return true;
  });

  // Группируем по наименованию корма
  const feedMap = {};
  filteredPurchases.forEach(p => {
    const name = p['Наименование корма'] || `Корм ID ${p['ID корма']}`;
    if (!feedMap[name]) feedMap[name] = { name, purchased: 0 };
    feedMap[name].purchased += parseFloat(p['Вес'] || 0);
  });

  // Считаем использованное (питание не фильтруем по дате — берём всё)
  const usedMap = {};
  feeding.forEach(f => {
    const name = f['Наименование корма'] || `Корм ID ${f['ID корма']}`;
    usedMap[name] = (usedMap[name] || 0) + parseFloat(f['Использовано корма'] || 0);
  });

  const rows = Object.values(feedMap)
    .map(f => ({
      Корм:              f.name,
      'Закуплено кг':    f.purchased.toFixed(2),
      'Использовано кг': (usedMap[f.name] || 0).toFixed(2),
      'Остаток кг':      Math.max(0, f.purchased - (usedMap[f.name] || 0)).toFixed(2),
      _остаток:          Math.max(0, f.purchased - (usedMap[f.name] || 0)),
    }))
    .sort((a, b) => b['_остаток'] - a['_остаток']);

  const totalPurchased = rows.reduce((s, r) => s + parseFloat(r['Закуплено кг']), 0);
  const totalUsed      = rows.reduce((s, r) => s + parseFloat(r['Использовано кг']), 0);
  const totalLeft      = rows.reduce((s, r) => s + parseFloat(r['Остаток кг']), 0);
  const lowStock       = rows.filter(r => r['_остаток'] < 10 && r['_остаток'] >= 0 && parseFloat(r['Закуплено кг']) > 0);

  const columns = [
    { key: 'Корм', label: 'Наименование корма' },
    { key: 'Закуплено кг',    label: 'Закуплено (кг)' },
    { key: 'Использовано кг', label: 'Использовано (кг)' },
    {
      key: 'Остаток кг', label: 'Остаток (кг)',
      render: (v, row) => {
        const pct = parseFloat(row['Закуплено кг']) > 0
          ? (parseFloat(v) / parseFloat(row['Закуплено кг'])) * 100 : 0;
        const color = pct > 50 ? '#3B6D11' : pct > 20 ? '#854F0B' : '#A32D2D';
        return (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontWeight: 600, color, minWidth: 50 }}>{v}</span>
            <div style={{ flex: 1, height: 6, background: '#f0f0f0', borderRadius: 3, minWidth: 80 }}>
              <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', background: color, borderRadius: 3 }} />
            </div>
            <span style={{ fontSize: 11, color: '#aaa', minWidth: 32 }}>{pct.toFixed(0)}%</span>
          </div>
        );
      },
    },
  ];

  // ── Печать ────────────────────────────────────────────────────────────────
  const handlePrint = () => {
    let html = '';
    if (dateFrom || dateTo) {
      html += `<p style="text-align:center; color:#555; margin-bottom:12px;">
        Период закупок: с ${dateFrom || '...'} по ${dateTo || '...'}
      </p>`;
    }
    html += `<div class="stats">`;
    html += `<div class="stat-box"><div class="num">${totalPurchased.toFixed(1)} кг</div><div class="label">Закуплено</div></div>`;
    html += `<div class="stat-box"><div class="num">${totalUsed.toFixed(1)} кг</div><div class="label">Использовано</div></div>`;
    html += `<div class="stat-box"><div class="num">${totalLeft.toFixed(1)} кг</div><div class="label">Остаток</div></div>`;
    html += `</div>`;
    if (lowStock.length > 0) {
      html += `<div class="warn">⚠️ Заканчивается (менее 10 кг): ${lowStock.map(r => r.Корм).join(', ')}</div>`;
    }
    html += `<table><thead><tr><th>Корм</th><th>Закуплено (кг)</th><th>Использовано (кг)</th><th>Остаток (кг)</th></tr></thead><tbody>`;
    rows.forEach(row => {
      html += `<tr><td>${row.Корм}</td><td>${row['Закуплено кг']}</td><td>${row['Использовано кг']}</td><td>${row['Остаток кг']}</td></tr>`;
    });
    html += `<tr style="font-weight:bold; background:#f5f5f5">
      <td>Итого</td>
      <td>${totalPurchased.toFixed(2)}</td>
      <td>${totalUsed.toFixed(2)}</td>
      <td>${totalLeft.toFixed(2)}</td>
    </tr>`;
    html += `</tbody></table>`;
    printHtml('Отчёт: Остаток корма', html);
  };

  if (loading) return <div style={{ padding: 40, textAlign: 'center', color: '#aaa' }}>Загрузка...</div>;

  return (
    <div>
      {/* Кнопка печати */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <button onClick={handlePrint} style={{
          padding: '8px 12px', border: '1px solid #ddd',
          background: '#fff', borderRadius: 6, cursor: 'pointer', fontSize: 13,
        }}>🖨 Печать</button>
      </div>

      {/* Статистика */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
        <StatCard label="Всего закуплено (кг)" value={totalPurchased.toFixed(1)} icon="📦" color="#1D9E75" />
        <StatCard label="Использовано (кг)"    value={totalUsed.toFixed(1)}      icon="🍽"  color="#854F0B" />
        <StatCard label="Остаток (кг)"         value={totalLeft.toFixed(1)}       icon="🥫"  color="#185FA5" />
      </div>

      {/* Фильтр по датам — как в усыновлениях */}
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16,
        padding: '12px 16px', background: '#fff',
        border: '0.5px solid #e8e8e8', borderRadius: 10, flexWrap: 'wrap',
      }}>
        <span style={{ fontSize: 13, color: '#666' }}>Период закупок:</span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <label style={{ fontSize: 12, color: '#888' }}>с</label>
          <input type="date" value={dateFrom} onChange={e => setDateFrom(e.target.value)}
            style={{ padding: '6px 10px', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 13 }} />
          <label style={{ fontSize: 12, color: '#888' }}>по</label>
          <input type="date" value={dateTo} onChange={e => setDateTo(e.target.value)}
            style={{ padding: '6px 10px', border: '0.5px solid #d0d0d0', borderRadius: 6, fontSize: 13 }} />
        </div>
        {(dateFrom || dateTo) && (
          <button onClick={() => { setDateFrom(''); setDateTo(''); }} style={{
            background: 'none', border: 'none', cursor: 'pointer', color: '#999', fontSize: 13,
          }}>Сбросить</button>
        )}
        <span style={{ marginLeft: 'auto', fontSize: 13, color: '#888' }}>
          Найдено позиций: <b>{rows.length}</b>
          {(dateFrom || dateTo) && (
            <span style={{ color: '#aaa' }}> · закупок: {filteredPurchases.length}</span>
          )}
        </span>
      </div>

      {/* Предупреждение о заканчивающемся корме */}
      {lowStock.length > 0 && (
        <div style={{
          background: '#FAEEDA', border: '0.5px solid #F0A500',
          borderRadius: 8, padding: '10px 16px', marginBottom: 16,
          fontSize: 13, color: '#854F0B',
        }}>
          ⚠️ Заканчивается (менее 10 кг): {lowStock.map(r => r.Корм).join(', ')}
        </div>
      )}

      {/* Таблица */}
      <div style={{ background: '#fff', border: '0.5px solid #e8e8e8', borderRadius: 10, overflow: 'hidden' }}>
        <ReportTable columns={columns} rows={rows} emptyText="Нет данных о закупках за выбранный период" />
        {rows.length > 0 && (
          <div style={{
            padding: '10px 14px', borderTop: '0.5px solid #f0f0f0',
            background: '#fafafa', fontSize: 12, color: '#888', display: 'flex', gap: 24,
          }}>
            <span>Итого закуплено: <b>{totalPurchased.toFixed(2)} кг</b></span>
            <span>Использовано: <b>{totalUsed.toFixed(2)} кг</b></span>
            <span>Остаток: <b style={{ color: '#0F6E56' }}>{totalLeft.toFixed(2)} кг</b></span>
          </div>
        )}
      </div>
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ГЛАВНАЯ СТРАНИЦА ОТЧЁТОВ
// ═══════════════════════════════════════════════════════════════════════════════
const TABS = [
  { id: 'species',    label: '🐾 По виду питомцев',     component: ReportBySpecies },
  { id: 'adoptions', label: '🏠 Усыновления за период', component: ReportAdoptions },
  { id: 'feed',      label: '🥫 Остаток корма',         component: ReportFeedRemainder },
]

export default function ReportsPage({ role }) {
  const [tab, setTab] = useState('species')
  const Current = TABS.find(t => t.id === tab)?.component

  return (
    <div>
      <h2 style={{ margin: '0 0 20px', fontSize: 20, fontWeight: 600 }}>Отчёты</h2>
      <div style={{
        display: 'flex', gap: 4, marginBottom: 20,
        background: '#fff', border: '0.5px solid #e8e8e8',
        borderRadius: 10, padding: 6,
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, padding: '9px 12px',
            background: tab === t.id ? '#E1F5EE' : 'transparent',
            border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 13,
            fontWeight: tab === t.id ? 600 : 400,
            color: tab === t.id ? '#0F6E56' : '#555',
            transition: 'all .15s',
          }}>{t.label}</button>
        ))}
      </div>
      {Current && <Current role={role} />}
    </div>
  )
}
