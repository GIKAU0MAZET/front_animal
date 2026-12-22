import { useState, useEffect } from "react";
import {
  medicalCardsApi,
  vaccinationsApi,
  proceduresApi,
  animalsApi,
  api,
} from "../api/index.js";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const fmt = (v) => (v ? String(v).slice(0, 10) : "—");

const STATUS_COLOR = {
  Выполнено: { bg: "#EAF3DE", text: "#3B6D11" },
  Запланировано: { bg: "#E6F1FB", text: "#185FA5" },
  Просрочено: { bg: "#FCEBEB", text: "#A32D2D" },
};

const Badge = ({ children, status }) => {
  const c = STATUS_COLOR[status] || { bg: "#F1EFE8", text: "#5F5E5A" };
  return (
    <span
      style={{
        background: c.bg,
        color: c.text,
        fontSize: 11,
        fontWeight: 600,
        padding: "2px 9px",
        borderRadius: 20,
        display: "inline-block",
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

// ─── Модалка ──────────────────────────────────────────────────────────────────
const Modal = ({ open, onClose, title, children }) => {
  if (!open) return null;
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.4)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 1000,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "#fff",
          borderRadius: 12,
          width: 520,
          maxWidth: "95vw",
          maxHeight: "88vh",
          overflowY: "auto",
          boxShadow: "0 8px 32px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 22px 14px",
            borderBottom: "0.5px solid #e8e8e8",
          }}
        >
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>{title}</h3>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              fontSize: 22,
              color: "#999",
            }}
          >
            ×
          </button>
        </div>
        <div style={{ padding: "20px 22px" }}>{children}</div>
      </div>
    </div>
  );
};

const Field = ({ label, children }) => (
  <div style={{ marginBottom: 13 }}>
    <label
      style={{
        display: "block",
        fontSize: 12,
        color: "#666",
        marginBottom: 4,
        fontWeight: 500,
      }}
    >
      {label}
    </label>
    {children}
  </div>
);

const Inp = (props) => (
  <input
    {...props}
    style={{
      width: "100%",
      padding: "7px 10px",
      border: "0.5px solid #d0d0d0",
      borderRadius: 6,
      fontSize: 14,
      boxSizing: "border-box",
      ...props.style,
    }}
  />
);

const Sel = ({ children, ...props }) => (
  <select
    {...props}
    style={{
      width: "100%",
      padding: "7px 10px",
      border: "0.5px solid #d0d0d0",
      borderRadius: 6,
      fontSize: 14,
      background: "#fff",
    }}
  >
    {children}
  </select>
);

const Btn = ({ children, onClick, variant = "default", disabled }) => {
  const v = {
    default: { bg: "#f5f5f5", border: "#d0d0d0", color: "#333" },
    primary: { bg: "#1D9E75", border: "#0F6E56", color: "#fff" },
    danger: { bg: "#FCEBEB", border: "#E24B4A", color: "#A32D2D" },
    ghost: { bg: "transparent", border: "#d0d0d0", color: "#555" },
  }[variant];
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "6px 14px",
        borderRadius: 6,
        fontSize: 13,
        fontWeight: 500,
        cursor: disabled ? "not-allowed" : "pointer",
        border: `0.5px solid ${v.border}`,
        background: v.bg,
        color: v.color,
        opacity: disabled ? 0.5 : 1,
      }}
    >
      {children}
    </button>
  );
};

// ─── Мини-таблица внутри карточки ────────────────────────────────────────────
const MiniTable = ({ columns, rows, onEdit, onDelete, canEdit, canDelete }) => {
  if (!rows.length)
    return (
      <div
        style={{
          padding: "16px 0",
          textAlign: "center",
          color: "#bbb",
          fontSize: 13,
        }}
      >
        Нет записей
      </div>
    );
  return (
    <div style={{ overflowX: "auto" }}>
      <table
        style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}
      >
        <thead>
          <tr>
            {columns.map((c) => (
              <th
                key={c.key}
                style={{
                  textAlign: "left",
                  padding: "6px 10px",
                  borderBottom: "0.5px solid #e8e8e8",
                  color: "#aaa",
                  fontWeight: 500,
                  whiteSpace: "nowrap",
                }}
              >
                {c.label}
              </th>
            ))}
            {(canEdit || canDelete) && <th style={{ width: 100 }} />}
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
                    padding: "7px 10px",
                    borderBottom: "0.5px solid #f5f5f5",
                    color: "#222",
                  }}
                >
                  {c.render ? c.render(row[c.key], row) : (row[c.key] ?? "—")}
                </td>
              ))}
              {(canEdit || canDelete) && (
                <td
                  style={{
                    padding: "5px 10px",
                    borderBottom: "0.5px solid #f5f5f5",
                    whiteSpace: "nowrap",
                  }}
                >
                  {canEdit && (
                    <button
                      onClick={() => onEdit(row)}
                      style={{
                        marginRight: 4,
                        padding: "3px 8px",
                        borderRadius: 4,
                        fontSize: 11,
                        background: "#f5f5f5",
                        border: "0.5px solid #d0d0d0",
                        cursor: "pointer",
                      }}
                    >
                      Изм.
                    </button>
                  )}
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ─── Карточка медкарты ────────────────────────────────────────────────────────
const MedCard = ({
  card,
  vaccinations,
  procedures,
  employees,
  onAddVacc,
  onEditVacc,
  onDeleteVacc,
  onAddProc,
  onEditProc,
  onDeleteProc,
  onDeleteCard,
  role,
}) => {
  const [open, setOpen] = useState(false);

  const canEdit = ["admin", "director", "vet"].includes(role);
  const canDelete = ["admin", "director"].includes(role);
  const canAdd = ["admin", "vet"].includes(role);

  const myVacc = vaccinations.filter((v) => v["ID карты"] == card["ID карты"]);
  const myProc = procedures.filter((p) => p["ID карты"] == card["ID карты"]);

  const pendingVacc = myVacc.filter(
    (v) => v["Статус"] === "Запланировано",
  ).length;
  const pendingProc = myProc.filter(
    (p) => p["Статус"] === "Запланировано",
  ).length;
  const overdueVacc = myVacc.filter((v) => v["Статус"] === "Просрочено").length;
  const overdueProc = myProc.filter((p) => p["Статус"] === "Просрочено").length;

  const vaccCols = [
    { key: "Название вакцинации", label: "Вакцина" },
    { key: "Дата_план", label: "План", render: fmt },
    { key: "Дата проведения", label: "Факт", render: fmt },
    {
      key: "Статус",
      label: "Статус",
      render: (v) => (v ? <Badge status={v}>{v}</Badge> : "—"),
    },
    {
      key: "Исполнитель ФИО",
      label: "Исполнитель"
    }
  ];

  const procCols = [
    { key: "Название процедуры", label: "Процедура" },
    { key: "Дата_план", label: "План", render: fmt },
    { key: "Дата проведения", label: "Факт", render: fmt },
    {
      key: "Статус",
      label: "Статус",
      render: (v) => (v ? <Badge status={v}>{v}</Badge> : "—"),
    },
    {
      key: "Исполнитель ФИО",
      label: "Исполнитель"
    }
  ];

  const hasAlerts = overdueVacc > 0 || overdueProc > 0;

  return (
    <div
      style={{
        background: "#fff",
        border: `0.5px solid ${hasAlerts ? "#F0A500" : "#e8e8e8"}`,
        borderRadius: 10,
        overflow: "hidden",
        marginBottom: 12,
      }}
    >
      {/* Шапка карточки */}
      <div
        onClick={() => setOpen((o) => !o)}
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          padding: "14px 18px",
          cursor: "pointer",
          background: open ? "#f9fffe" : "#fff",
          borderBottom: open ? "0.5px solid #f0f0f0" : "none",
          transition: "background .1s",
        }}
      >
        {/* Аватар */}
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: "linear-gradient(135deg, #E1F5EE, #e8f5ff)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 22,
            flexShrink: 0,
          }}
        >
          {card["Вид"] === "Собака"
            ? "🐕"
            : card["Вид"] === "Кошка"
              ? "🐈"
              : "🐾"}
        </div>

        {/* Инфо */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#111" }}>
              {card["Кличка питомца"] || `Питомец ID ${card["ID питомца"]}`}
            </span>
            {card["Вид"] && (
              <span
                style={{
                  fontSize: 11,
                  color: "#888",
                  background: "#f5f5f5",
                  padding: "1px 8px",
                  borderRadius: 10,
                }}
              >
                {card["Вид"]}
              </span>
            )}
            {hasAlerts && (
              <span
                style={{
                  fontSize: 11,
                  color: "#A32D2D",
                  background: "#FCEBEB",
                  padding: "1px 8px",
                  borderRadius: 10,
                }}
              >
                ⚠️ Просрочено
              </span>
            )}
          </div>
          <div style={{ fontSize: 12, color: "#aaa", marginTop: 2 }}>
            Карта №{card["ID карты"]} · Создана: {fmt(card["Дата создания"])}
          </div>
        </div>

        {/* Счётчики */}
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <div style={{ textAlign: "center", fontSize: 11 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#185FA5" }}>
              {myVacc.length}
            </div>
            <div style={{ color: "#aaa" }}>вакцин</div>
          </div>
          <div style={{ width: 1, height: 30, background: "#f0f0f0" }} />
          <div style={{ textAlign: "center", fontSize: 11 }}>
            <div style={{ fontWeight: 700, fontSize: 16, color: "#0F6E56" }}>
              {myProc.length}
            </div>
            <div style={{ color: "#aaa" }}>процедур</div>
          </div>
          {pendingVacc + pendingProc > 0 && (
            <>
              <div style={{ width: 1, height: 30, background: "#f0f0f0" }} />
              <div style={{ textAlign: "center", fontSize: 11 }}>
                <div
                  style={{ fontWeight: 700, fontSize: 16, color: "#854F0B" }}
                >
                  {pendingVacc + pendingProc}
                </div>
                <div style={{ color: "#aaa" }}>план</div>
              </div>
            </>
          )}
          <span style={{ color: "#aaa", fontSize: 18, marginLeft: 4 }}>
            {open ? "▾" : "▸"}
          </span>
        </div>
      </div>

      {/* Раскрытая часть */}
      {open && (
        <div style={{ padding: "16px 18px" }}>
          {/* Вакцинации */}
          <div style={{ marginBottom: 20 }}>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: "#185FA5" }}>
                💉 Вакцинации ({myVacc.length})
              </div>
              {canAdd && (
                <button
                  onClick={() => onAddVacc(card)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: 6,
                    fontSize: 12,
                    background: "#E6F1FB",
                    border: "0.5px solid #185FA5",
                    color: "#185FA5",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                >
                  + Добавить
                </button>
              )}
            </div>
            <MiniTable
              columns={vaccCols}
              rows={myVacc}
              onEdit={onEditVacc}
              onDelete={onDeleteVacc}
              canEdit={canEdit}
              canDelete={canDelete}
            />
          </div>

          {/* Процедуры */}
          <div>
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                marginBottom: 10,
              }}
            >
              <div style={{ fontSize: 13, fontWeight: 600, color: "#0F6E56" }}>
                🏥 Процедуры ({myProc.length})
              </div>
              {canAdd && (
                <button
                  onClick={() => onAddProc(card)}
                  style={{
                    padding: "4px 12px",
                    borderRadius: 6,
                    fontSize: 12,
                    background: "#E1F5EE",
                    border: "0.5px solid #1D9E75",
                    color: "#0F6E56",
                    cursor: "pointer",
                    fontWeight: 500,
                  }}
                >
                  + Добавить
                </button>
              )}
            </div>
            <MiniTable
              columns={procCols}
              rows={myProc}
              onEdit={onEditProc}
              onDelete={onDeleteProc}
              canEdit={canEdit}
              canDelete={canDelete}
            />
          </div>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ГЛАВНАЯ СТРАНИЦА
// ═══════════════════════════════════════════════════════════════════════════════
export default function MedicalPage({ role }) {
  const [cards, setCards] = useState([]);
  const [vaccinations, setVaccinations] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [animals, setAnimals] = useState([]);
  const [freeAnimals, setFreeAnimals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [employees, setEmployees] = useState([]);

  // Модалки
  const [vaccModal, setVaccModal] = useState(null); // null | {mode:'add'|'edit', cardId, data}
  const [procModal, setProcModal] = useState(null);
  const [cardModal, setCardModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const canAdd = ["admin", "vet"].includes(role);
  const canAddCard = ["admin", "vet"].includes(role);

  const load = async () => {
    setLoading(true);
    try {
      const [c, v, p, a, e] = await Promise.all([
        api.get("/medical-cards"),
        api.get("/vaccinations"),
        api.get("/procedures"),
        api.get("/animals"),
        api.get("/employees"),
      ]);
      const cardsList = Array.isArray(c) ? c : [];
      const animalsList = Array.isArray(a) ? a : [];
      setCards(cardsList);
      setVaccinations(Array.isArray(v) ? v : []);
      setProcedures(Array.isArray(p) ? p : []);
      setAnimals(animalsList);
      setEmployees(Array.isArray(e) ? e : []);
      const takenIds = new Set(cardsList.map((c) => String(c["ID питомца"])));
      setFreeAnimals(
        animalsList.filter((a) => !takenIds.has(String(a["ID питомца"]))),
      );
    } catch (e) {
      setError("Не удалось загрузить данные");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  // ── Медкарта ───────────────────────────────────────────────────────────────
  const [cardForm, setCardForm] = useState({});
  const saveCard = async () => {
    setSaving(true);
    try {
      await medicalCardsApi.create(cardForm);
      setCardModal(false);
      setCardForm({});
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };
  const deleteCard = async (card) => {
    if (
      !confirm(
        `Удалить медкарту питомца "${card["Кличка питомца"]}"? Все вакцинации и процедуры тоже будут удалены.`,
      )
    )
      return;
    try {
      await medicalCardsApi.remove(card["ID карты"]);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  // ── Вакцинации ─────────────────────────────────────────────────────────────
  const [vaccForm, setVaccForm] = useState({});
  const openAddVacc = (card) => {
    setVaccForm({ "ID карты": card["ID карты"] });
    setVaccModal({ mode: "add" });
  };
  const openEditVacc = (row) => {
    setVaccForm({ ...row });
    setVaccModal({ mode: "edit" });
  };
  const saveVacc = async () => {
    setSaving(true);
    try {
      if (vaccModal.mode === "edit") {
        await vaccinationsApi.update(vaccForm["ID вакцинации"], vaccForm);
      } else {
        await vaccinationsApi.create(vaccForm);
      }
      setVaccModal(null);
      setVaccForm({});
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };
  const deleteVacc = async (row) => {
    if (!confirm(`Удалить вакцинацию "${row["Название вакцинации"]}"?`)) return;
    try {
      await vaccinationsApi.remove(row["ID вакцинации"]);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  // ── Процедуры ──────────────────────────────────────────────────────────────
  const [procForm, setProcForm] = useState({});
  const openAddProc = (card) => {
    setProcForm({
      "ID карты": card["ID карты"],
      "ID питомца": card["ID питомца"],
    });
    setProcModal({ mode: "add" });
  };
  const openEditProc = (row) => {
    setProcForm({ ...row });
    setProcModal({ mode: "edit" });
  };
  const saveProc = async () => {
    setSaving(true);
    try {
      if (procModal.mode === "edit") {
        await proceduresApi.update(procForm["ID процедуры"], procForm);
      } else {
        await proceduresApi.create(procForm);
      }
      setProcModal(null);
      setProcForm({});
      await load();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };
  const deleteProc = async (row) => {
    if (!confirm(`Удалить процедуру "${row["Название процедуры"]}"?`)) return;
    try {
      await proceduresApi.remove(row["ID процедуры"]);
      await load();
    } catch (e) {
      setError(e.message);
    }
  };

  const filtered = cards.filter(
    (c) =>
      (c["Кличка питомца"] || "")
        .toLowerCase()
        .includes(search.toLowerCase()) ||
      (c["Вид"] || "").toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      {/* Шапка */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
          Медицинские карты
        </h2>
        {canAddCard && (
          <button
            onClick={() => setCardModal(true)}
            style={{
              padding: "7px 16px",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 500,
              background: "#1D9E75",
              color: "#fff",
              border: "none",
              cursor: "pointer",
            }}
          >
            + Создать медкарту
          </button>
        )}
      </div>

      {error && (
        <div
          style={{
            background: "#FCEBEB",
            color: "#A32D2D",
            borderRadius: 8,
            padding: "10px 14px",
            fontSize: 13,
            marginBottom: 16,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          {error}
          <button
            onClick={() => setError("")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#A32D2D",
              fontSize: 16,
            }}
          >
            ×
          </button>
        </div>
      )}

      {/* Поиск */}
      <div style={{ marginBottom: 16 }}>
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Поиск по кличке или виду питомца..."
          style={{
            width: "100%",
            maxWidth: 360,
            padding: "8px 12px",
            border: "0.5px solid #d0d0d0",
            borderRadius: 6,
            fontSize: 13,
            background: "#fff",
            outline: "none",
          }}
        />
      </div>

      {loading ? (
        <div style={{ textAlign: "center", padding: 48, color: "#aaa" }}>
          Загрузка...
        </div>
      ) : filtered.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: 48,
            color: "#bbb",
            background: "#fff",
            borderRadius: 10,
            border: "0.5px solid #e8e8e8",
          }}
        >
          {cards.length === 0
            ? "Нет медкарт. Создайте первую."
            : "Ничего не найдено"}
        </div>
      ) : (
        filtered.map((card) => (
          <MedCard
            key={card["ID карты"]}
            card={card}
            vaccinations={vaccinations}
            procedures={procedures}
            role={role}
            employees={employees}
            onAddVacc={openAddVacc}
            onEditVacc={openEditVacc}
            onDeleteVacc={deleteVacc}
            onAddProc={openAddProc}
            onEditProc={openEditProc}
            onDeleteProc={deleteProc}
            onDeleteCard={deleteCard}
          />
        ))
      )}

      {/* Модалка: создать медкарту */}
      <Modal
        open={cardModal}
        onClose={() => setCardModal(false)}
        title="Создать медкарту"
      >
        <Field label="Питомец">
          <Sel
            value={cardForm["ID питомца"] || ""}
            onChange={(e) =>
              setCardForm((f) => ({ ...f, "ID питомца": e.target.value }))
            }
          >
            <option value="">— Выберите питомца —</option>
            {freeAnimals.map((a) => (
              <option key={a["ID питомца"]} value={a["ID питомца"]}>
                {a["Кличка питомца"]} ({a["Вид"]}
                {a["Порода"] ? `, ${a["Порода"]}` : ""})
              </option>
            ))}
          </Sel>
        </Field>
        <Field label="Дата создания">
          <Inp
            type="date"
            value={cardForm["Дата создания"] || ""}
            onChange={(e) =>
              setCardForm((f) => ({ ...f, "Дата создания": e.target.value }))
            }
          />
        </Field>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            marginTop: 20,
            paddingTop: 16,
            borderTop: "0.5px solid #f0f0f0",
          }}
        >
          <Btn onClick={() => setCardModal(false)}>Отмена</Btn>
          <Btn variant="primary" onClick={saveCard} disabled={saving}>
            {saving ? "Сохранение..." : "Сохранить"}
          </Btn>
        </div>
      </Modal>

      {/* Модалка: вакцинация */}
      <Modal
        open={!!vaccModal}
        onClose={() => setVaccModal(null)}
        title={
          vaccModal?.mode === "edit"
            ? "Редактировать вакцинацию"
            : "Добавить вакцинацию"
        }
      >
        <Field label="Название вакцины">
          <Inp
            value={vaccForm["Название вакцинации"] || ""}
            onChange={(e) =>
              setVaccForm((f) => ({
                ...f,
                "Название вакцинации": e.target.value,
              }))
            }
          />
        </Field>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Field label="Дата план">
            <Inp
              type="date"
              value={
                vaccForm["Дата_план"]
                  ? String(vaccForm["Дата_план"]).slice(0, 10)
                  : ""
              }
              onChange={(e) =>
                setVaccForm((f) => ({ ...f, Дата_план: e.target.value }))
              }
            />
          </Field>
          <Field label="Дата проведения">
            <Inp
              type="date"
              value={
                vaccForm["Дата проведения"]
                  ? String(vaccForm["Дата проведения"]).slice(0, 10)
                  : ""
              }
              onChange={(e) =>
                setVaccForm((f) => ({
                  ...f,
                  "Дата проведения": e.target.value,
                }))
              }
            />
          </Field>
        </div>
        <Field label="Статус">
          <Sel
            value={vaccForm["Статус"] || ""}
            onChange={(e) =>
              setVaccForm((f) => ({ ...f, Статус: e.target.value }))
            }
          >
            <option value="">— Выберите —</option>
            <option>Запланировано</option>
            <option>Выполнено</option>
            <option>Просрочено</option>
          </Sel>
        </Field>
        <Field label="Исполнитель">
          <Sel
            value={vaccForm["Исполнитель"] || ""}
            onChange={(e) =>
              setVaccForm((f) => ({
                ...f,
                Исполнитель: e.target.value,
              }))
            }
          >
            <option value="">— Выберите ветеринара —</option>

            {employees
              .filter((e) => e["Должность"] === "Ветеринар")
              .map((e) => (
                <option key={e["Табельный номер"]} value={e["Табельный номер"]}>
                  {e["Фамилия сотрудника"]} {e["Имя сотрудника"]}
                </option>
              ))}
          </Sel>
        </Field>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            marginTop: 20,
            paddingTop: 16,
            borderTop: "0.5px solid #f0f0f0",
          }}
        >
          <Btn onClick={() => setVaccModal(null)}>Отмена</Btn>
          <Btn variant="primary" onClick={saveVacc} disabled={saving}>
            {saving ? "Сохранение..." : "Сохранить"}
          </Btn>
        </div>
      </Modal>

      {/* Модалка: процедура */}
      <Modal
        open={!!procModal}
        onClose={() => setProcModal(null)}
        title={
          procModal?.mode === "edit"
            ? "Редактировать процедуру"
            : "Добавить процедуру"
        }
      >
        <Field label="Название процедуры">
          <Inp
            value={procForm["Название процедуры"] || ""}
            onChange={(e) =>
              setProcForm((f) => ({
                ...f,
                "Название процедуры": e.target.value,
              }))
            }
          />
        </Field>
        <div
          style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}
        >
          <Field label="Дата план">
            <Inp
              type="date"
              value={
                procForm["Дата_план"]
                  ? String(procForm["Дата_план"]).slice(0, 10)
                  : ""
              }
              onChange={(e) =>
                setProcForm((f) => ({ ...f, Дата_план: e.target.value }))
              }
            />
          </Field>
          <Field label="Дата проведения">
            <Inp
              type="date"
              value={
                procForm["Дата проведения"]
                  ? String(procForm["Дата проведения"]).slice(0, 10)
                  : ""
              }
              onChange={(e) =>
                setProcForm((f) => ({
                  ...f,
                  "Дата проведения": e.target.value,
                }))
              }
            />
          </Field>
        </div>
        <Field label="Статус">
          <Sel
            value={procForm["Статус"] || ""}
            onChange={(e) =>
              setProcForm((f) => ({ ...f, Статус: e.target.value }))
            }
          >
            <option value="">— Выберите —</option>
            <option>Запланировано</option>
            <option>Выполнено</option>
            <option>Просрочено</option>
          </Sel>
        </Field>
        <Field label="Исполнитель">
          <Sel
            value={procForm["Исполнитель"] || ""}
            onChange={(e) =>
              setProcForm((f) => ({
                ...f,
                Исполнитель: e.target.value,
              }))
            }
          >
            <option value="">— Выберите ветеринара —</option>

            {employees
              .filter((emp) => emp["Должность"] === "Ветеринар")
              .map((emp) => (
                <option
                  key={emp["Табельный номер"]}
                  value={emp["Табельный номер"]}
                >
                  {emp["Фамилия сотрудника"]} {emp["Имя сотрудника"]}
                </option>
              ))}
          </Sel>
        </Field>
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: 8,
            marginTop: 20,
            paddingTop: 16,
            borderTop: "0.5px solid #f0f0f0",
          }}
        >
          <Btn onClick={() => setProcModal(null)}>Отмена</Btn>
          <Btn variant="primary" onClick={saveProc} disabled={saving}>
            {saving ? "Сохранение..." : "Сохранить"}
          </Btn>
        </div>
      </Modal>
    </div>
  );
}
