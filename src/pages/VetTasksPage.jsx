import { useState, useEffect } from "react";
import { api, vaccinationsApi, proceduresApi } from "../api/index.js";

const fmt = (v) => (v ? String(v).slice(0, 10) : "—");

const STATUS_COLOR = {
  Выполнено: { bg: "#EAF3DE", text: "#3B6D11" },
  Запланировано: { bg: "#E6F1FB", text: "#185FA5" },
  Просрочено: { bg: "#FCEBEB", text: "#A32D2D" },
};

const Badge = ({ status }) => {
  const c = STATUS_COLOR[status] || { bg: "#f5f5f5", text: "#555" };
  return (
    <span
      style={{
        background: c.bg,
        color: c.text,
        fontSize: 11,
        fontWeight: 600,
        padding: "2px 10px",
        borderRadius: 20,
      }}
    >
      {status}
    </span>
  );
};

// ─── Модалка редактирования статуса ──────────────────────────────────────────
const EditModal = ({ open, onClose, item, type, onSave }) => {
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (item) setForm({ ...item });
  }, [item]);

  if (!open || !item) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await onSave(form);
    } finally {
      setSaving(false);
    }
  };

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
          width: 460,
          maxWidth: "95vw",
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
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>
            {type === "vacc" ? "Вакцинация" : "Процедура"}
          </h3>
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
        <div style={{ padding: "20px 22px" }}>
          {/* Инфо только для чтения */}
          <div
            style={{
              background: "#f9f9f9",
              borderRadius: 8,
              padding: "12px 14px",
              marginBottom: 16,
              fontSize: 13,
            }}
          >
            <div style={{ fontWeight: 600, fontSize: 14, marginBottom: 6 }}>
              {form["Название вакцинации"] || form["Название процедуры"]}
            </div>
            <div style={{ color: "#888" }}>
              Питомец:{" "}
              <b style={{ color: "#111" }}>
                {form["Кличка питомца"] || `ID ${form["ID питомца"]}`}
              </b>
            </div>
            <div style={{ color: "#888", marginTop: 2 }}>
              Запланировано:{" "}
              <b style={{ color: "#111" }}>{fmt(form["Дата_план"])}</b>
            </div>
          </div>

          <div style={{ marginBottom: 14 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                color: "#666",
                marginBottom: 4,
                fontWeight: 500,
              }}
            >
              Дата проведения
            </label>
            <input
              type="date"
              value={
                form["Дата проведения"]
                  ? String(form["Дата проведения"]).slice(0, 10)
                  : ""
              }
              onChange={(e) =>
                setForm((f) => ({ ...f, "Дата проведения": e.target.value }))
              }
              style={{
                width: "100%",
                padding: "7px 10px",
                boxSizing: "border-box",
                border: "0.5px solid #d0d0d0",
                borderRadius: 6,
                fontSize: 14,
              }}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <label
              style={{
                display: "block",
                fontSize: 12,
                color: "#666",
                marginBottom: 4,
                fontWeight: 500,
              }}
            >
              Статус
            </label>
            <select
              value={form["Статус"] || ""}
              onChange={(e) =>
                setForm((f) => ({ ...f, Статус: e.target.value }))
              }
              style={{
                width: "100%",
                padding: "7px 10px",
                border: "0.5px solid #d0d0d0",
                borderRadius: 6,
                fontSize: 14,
                background: "#fff",
              }}
            >
              <option value="">— Выберите —</option>
              <option>Запланировано</option>
              <option>Выполнено</option>
              <option>Просрочено</option>
            </select>
          </div>

          {/* Быстрые кнопки */}
          <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
            <button
              onClick={() =>
                setForm((f) => ({
                  ...f,
                  Статус: "Выполнено",
                  "Дата проведения": new Date().toISOString().slice(0, 10),
                }))
              }
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 500,
                background: "#EAF3DE",
                border: "0.5px solid #3B6D11",
                color: "#3B6D11",
                cursor: "pointer",
              }}
            >
              ✓ Выполнено сегодня
            </button>
            <button
              onClick={() => setForm((f) => ({ ...f, Статус: "Просрочено" }))}
              style={{
                flex: 1,
                padding: "8px",
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 500,
                background: "#FCEBEB",
                border: "0.5px solid #E24B4A",
                color: "#A32D2D",
                cursor: "pointer",
              }}
            >
              ✗ Просрочено
            </button>
          </div>

          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: 8,
              paddingTop: 16,
              borderTop: "0.5px solid #f0f0f0",
            }}
          >
            <button
              onClick={onClose}
              style={{
                padding: "7px 16px",
                borderRadius: 6,
                fontSize: 13,
                background: "#f5f5f5",
                border: "0.5px solid #d0d0d0",
                cursor: "pointer",
              }}
            >
              Отмена
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              style={{
                padding: "7px 16px",
                borderRadius: 6,
                fontSize: 13,
                fontWeight: 600,
                background: "#1D9E75",
                color: "#fff",
                border: "none",
                cursor: saving ? "not-allowed" : "pointer",
                opacity: saving ? 0.7 : 1,
              }}
            >
              {saving ? "Сохранение..." : "Сохранить"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Строка задачи ────────────────────────────────────────────────────────────
const TaskRow = ({ item, type, onEdit }) => {
  const isOverdue = item["Статус"] === "Просрочено";
  const isDone = item["Статус"] === "Выполнено";

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "12px 16px",
        borderBottom: "0.5px solid #f5f5f5",
        opacity: isDone ? 0.6 : 1,
        background: isOverdue ? "#fffaf9" : "#fff",
      }}
    >
      {/* Иконка типа */}
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          flexShrink: 0,
          background: type === "vacc" ? "#E6F1FB" : "#E1F5EE",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 18,
        }}
      >
        {type === "vacc" ? "💉" : "🏥"}
      </div>

      {/* Инфо */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontWeight: 600,
            fontSize: 13,
            color: "#111",
            textDecoration: isDone ? "line-through" : "none",
          }}
        >
          {item["Название вакцинации"] || item["Название процедуры"]}
        </div>
        <div style={{ fontSize: 11, color: "#888", marginTop: 2 }}>
          🐾 {item["Кличка питомца"] || `ID ${item["ID питомца"]}`}
          {item["Вид"] && ` · ${item["Вид"]}`}
        </div>
      </div>

      {/* Даты */}
      <div
        style={{
          textAlign: "right",
          fontSize: 12,
          color: "#888",
          minWidth: 100,
        }}
      >
        <div>
          План:{" "}
          <span
            style={{ color: isOverdue ? "#A32D2D" : "#555", fontWeight: 500 }}
          >
            {fmt(item["Дата_план"])}
          </span>
        </div>
        {item["Дата проведения"] && (
          <div style={{ color: "#3B6D11" }}>
            Факт: {fmt(item["Дата проведения"])}
          </div>
        )}
      </div>

      {/* Статус */}
      <div style={{ minWidth: 110, textAlign: "center" }}>
        <Badge status={item["Статус"] || "Запланировано"} />
      </div>

      {/* Кнопка */}
      {!isDone && (
        <button
          onClick={() => onEdit(item)}
          style={{
            padding: "5px 14px",
            borderRadius: 6,
            fontSize: 12,
            fontWeight: 500,
            background: "#f5f5f5",
            border: "0.5px solid #d0d0d0",
            cursor: "pointer",
            color: "#333",
            whiteSpace: "nowrap",
          }}
        >
          Изменить
        </button>
      )}
      {isDone && (
        <div style={{ width: 70, textAlign: "center" }}>
          <span style={{ fontSize: 18 }}>✅</span>
        </div>
      )}
    </div>
  );
};

// ═══════════════════════════════════════════════════════════════════════════════
// ГЛАВНАЯ СТРАНИЦА
// ═══════════════════════════════════════════════════════════════════════════════
export default function VetTasksPage({ role, employeeId }) {
  const [vaccinations, setVaccinations] = useState([]);
  const [procedures, setProcedures] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("pending"); // pending | done | all
  const [editModal, setEditModal] = useState(null); // { item, type }

  const load = async () => {
    setLoading(true);
    try {
      const [v, p] = await Promise.all([
        api.get("/vaccinations"),
        api.get("/procedures"),
      ]);
      console.log("Вакцинации:", v);
      console.log("Процедуры:", p);
      console.log("employeeId:", employeeId);
      // Фильтруем по табельному номеру
      const myVacc = (Array.isArray(v) ? v : []).filter(
        (x) => String(x["Исполнитель"]) === String(employeeId),
      );
      const myProc = (Array.isArray(p) ? p : []).filter(
        (x) => String(x["Исполнитель"]) === String(employeeId),
      );
      setVaccinations(myVacc);
      setProcedures(myProc);
    } catch (e) {
      setError("Не удалось загрузить задачи");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [employeeId]);

  const allTasks = [
    ...vaccinations.map((v) => ({ ...v, _type: "vacc" })),
    ...procedures.map((p) => ({ ...p, _type: "proc" })),
  ].sort((a, b) => {
    // Просроченные вверх, потом запланированные, потом выполненные
    const order = { Просрочено: 0, Запланировано: 1, Выполнено: 2 };
    return (order[a["Статус"]] ?? 1) - (order[b["Статус"]] ?? 1);
  });

  const pending = allTasks.filter((t) => t["Статус"] !== "Выполнено");
  const done = allTasks.filter((t) => t["Статус"] === "Выполнено");
  const overdue = allTasks.filter((t) => t["Статус"] === "Просрочено");

  const displayed =
    tab === "pending" ? pending : tab === "done" ? done : allTasks;

  const handleSave = async (form) => {
    const item = editModal.item;
    try {
      if (editModal.type === "vacc") {
        await vaccinationsApi.update(item["ID вакцинации"], form);
      } else {
        await proceduresApi.update(item["ID процедуры"], form);
      }
      setEditModal(null);
      await load();
    } catch (e) {
      setError("Ошибка при сохранении: " + e.message);
    }
  };

  return (
    <div>
      <h2 style={{ margin: "0 0 20px", fontSize: 20, fontWeight: 600 }}>
        Мои задачи
      </h2>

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

      {/* Статистика */}
      {!loading && (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: 12,
            marginBottom: 20,
          }}
        >
          {[
            {
              label: "Всего задач",
              value: allTasks.length,
              color: "#185FA5",
              icon: "📋",
            },
            {
              label: "Выполнено",
              value: done.length,
              color: "#3B6D11",
              icon: "✅",
            },
            {
              label: "Ожидает",
              value: pending.length - overdue.length,
              color: "#854F0B",
              icon: "⏳",
            },
            {
              label: "Просрочено",
              value: overdue.length,
              color: "#A32D2D",
              icon: "⚠️",
            },
          ].map((s) => (
            <div
              key={s.label}
              style={{
                background: "#fff",
                border: "0.5px solid #e8e8e8",
                borderRadius: 10,
                padding: "14px 16px",
                display: "flex",
                alignItems: "center",
                gap: 12,
              }}
            >
              <span style={{ fontSize: 22 }}>{s.icon}</span>
              <div>
                <div
                  style={{
                    fontSize: 22,
                    fontWeight: 700,
                    color: s.color,
                    lineHeight: 1,
                  }}
                >
                  {s.value}
                </div>
                <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>
                  {s.label}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Табы */}
      <div
        style={{
          display: "flex",
          gap: 4,
          marginBottom: 16,
          background: "#fff",
          border: "0.5px solid #e8e8e8",
          borderRadius: 10,
          padding: 5,
        }}
      >
        {[
          ["pending", `⏳ Активные (${pending.length})`],
          ["done", `✅ Выполненные (${done.length})`],
          ["all", `📋 Все (${allTasks.length})`],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            style={{
              flex: 1,
              padding: "8px 10px",
              border: "none",
              borderRadius: 7,
              background: tab === id ? "#E1F5EE" : "transparent",
              color: tab === id ? "#0F6E56" : "#555",
              fontWeight: tab === id ? 600 : 400,
              fontSize: 13,
              cursor: "pointer",
            }}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Список задач */}
      <div
        style={{
          background: "#fff",
          border: "0.5px solid #e8e8e8",
          borderRadius: 10,
          overflow: "hidden",
        }}
      >
        {loading ? (
          <div style={{ padding: 48, textAlign: "center", color: "#aaa" }}>
            Загрузка...
          </div>
        ) : displayed.length === 0 ? (
          <div
            style={{
              padding: 48,
              textAlign: "center",
              color: "#bbb",
              fontSize: 14,
            }}
          >
            {tab === "pending"
              ? "Нет активных задач 🎉"
              : tab === "done"
                ? "Нет выполненных задач"
                : "Нет задач"}
          </div>
        ) : (
          displayed.map((item, i) => (
            <TaskRow
              key={`${item._type}-${item["ID вакцинации"] || item["ID процедуры"]}`}
              item={item}
              type={item._type}
              onEdit={(item) => setEditModal({ item, type: item._type })}
            />
          ))
        )}
      </div>

      <EditModal
        open={!!editModal}
        onClose={() => setEditModal(null)}
        item={editModal?.item}
        type={editModal?.type}
        onSave={handleSave}
      />
    </div>
  );
}
