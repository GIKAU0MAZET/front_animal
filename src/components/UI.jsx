// ─── Badge ────────────────────────────────────────────────────────────────────
const BADGE_COLORS = {
  green: { bg: "#EAF3DE", text: "#3B6D11" },
  amber: { bg: "#FAEEDA", text: "#854F0B" },
  red: { bg: "#FCEBEB", text: "#A32D2D" },
  blue: { bg: "#E6F1FB", text: "#185FA5" },
  gray: { bg: "#F1EFE8", text: "#5F5E5A" },
  teal: { bg: "#E1F5EE", text: "#0F6E56" },
  coral: { bg: "#FAECE7", text: "#993C1D" },
  purple: { bg: "#EEEDFE", text: "#3C3489" },
};

export const Badge = ({ children, color = "gray" }) => {
  const c = BADGE_COLORS[color] || BADGE_COLORS.gray;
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
        whiteSpace: "nowrap",
      }}
    >
      {children}
    </span>
  );
};

// ─── Modal ────────────────────────────────────────────────────────────────────
export const Modal = ({ open, onClose, title, children, wide }) => {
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
          width: wide ? 680 : 520,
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
              lineHeight: 1,
              padding: "0 4px",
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

// ─── Form primitives ──────────────────────────────────────────────────────────
export const FormField = ({ label, children, half }) => (
  <div style={{ marginBottom: 13, gridColumn: half ? "span 1" : undefined }}>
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

export const Input = ({ ...props }) => (
  <input
    {...props}
    style={{
      width: "100%",
      padding: "7px 10px",
      border: "0.5px solid #d0d0d0",
      borderRadius: 6,
      fontSize: 14,
      background: "#fff",
      color: "#111",
      ...props.style,
    }}
  />
);

export const Select = ({ children, ...props }) => (
  <select
    {...props}
    style={{
      width: "100%",
      padding: "7px 10px",
      border: "0.5px solid #d0d0d0",
      borderRadius: 6,
      fontSize: 14,
      background: "#fff",
      color: "#111",
      cursor: "pointer",
    }}
  >
    {children}
  </select>
);

export const Textarea = ({ ...props }) => (
  <textarea
    {...props}
    style={{
      width: "100%",
      padding: "7px 10px",
      border: "0.5px solid #d0d0d0",
      borderRadius: 6,
      fontSize: 14,
      background: "#fff",
      color: "#111",
      resize: "vertical",
      minHeight: 72,
      ...props.style,
    }}
  />
);

// ─── Button ───────────────────────────────────────────────────────────────────
const BTN_VARIANTS = {
  default: { bg: "#f5f5f5", border: "#d0d0d0", color: "#333" },
  primary: { bg: "#1D9E75", border: "#0F6E56", color: "#fff" },
  danger: { bg: "#FCEBEB", border: "#E24B4A", color: "#A32D2D" },
  ghost: { bg: "transparent", border: "transparent", color: "#555" },
};

export const Btn = ({
  children,
  onClick,
  variant = "default",
  style: extra = {},
  disabled,
  type = "button",
}) => {
  const v = BTN_VARIANTS[variant] || BTN_VARIANTS.default;
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        padding: "7px 16px",
        borderRadius: 6,
        fontSize: 13,
        fontWeight: 500,
        cursor: disabled ? "not-allowed" : "pointer",
        border: `0.5px solid ${v.border}`,
        background: v.bg,
        color: v.color,
        opacity: disabled ? 0.5 : 1,
        transition: "opacity .15s, background .1s",
        ...extra,
      }}
    >
      {children}
    </button>
  );
};

// ─── DataTable ────────────────────────────────────────────────────────────────
export const DataTable = ({
  columns,
  rows,
  onEdit,
  loading,
  canEdit = true,
}) => {
  if (loading)
    return (
      <div
        style={{
          padding: 48,
          textAlign: "center",
          color: "#999",
          fontSize: 14,
        }}
      >
        Загрузка данных...
      </div>
    );
  if (!rows.length)
    return (
      <div
        style={{
          padding: 56,
          textAlign: "center",
          color: "#bbb",
          fontSize: 14,
        }}
      >
        Нет записей.
      </div>
    );
  const showActions = canEdit;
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
                  whiteSpace: "nowrap",
                  fontSize: 12,
                }}
              >
                {c.label}
              </th>
            ))}
            {showActions && (
              <th
                style={{
                  padding: "9px 14px",
                  borderBottom: "0.5px solid #e8e8e8",
                  width: 140,
                }}
              />
            )}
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
                    maxWidth: 200,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                    whiteSpace: "nowrap",
                  }}
                >
                  {c.render ? c.render(row[c.key], row) : (row[c.key] ?? "—")}
                </td>
              ))}
              {showActions && (
                <td
                  style={{
                    padding: "7px 14px",
                    borderBottom: "0.5px solid #f0f0f0",
                    whiteSpace: "nowrap",
                  }}
                >
                  {canEdit && (
                    <button
                      onClick={() => onEdit(row)}
                      style={{
                        marginRight: 6,
                        padding: "5px 12px",
                        borderRadius: 6,
                        fontSize: 13,
                        background: "#f5f5f5",
                        border: "0.5px solid #d0d0d0",
                        cursor: "pointer",
                        color: "#333",
                      }}
                    >
                      Изменить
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

// ─── PageShell ────────────────────────────────────────────────────────────────
export const PageShell = ({ title, onAdd, canAdd = true, children, extra }) => (
  <div>
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 20,
      }}
    >
      <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600, color: "#111" }}>
        {title}
      </h2>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        {extra}
        {onAdd && canAdd && (
          <button
            onClick={onAdd}
            style={{
              padding: "7px 16px",
              borderRadius: 6,
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
              border: "0.5px solid #0F6E56",
              background: "#1D9E75",
              color: "#fff",
            }}
          >
            + Добавить
          </button>
        )}
      </div>
    </div>
    <div
      style={{
        background: "#fff",
        border: "0.5px solid #e8e8e8",
        borderRadius: 10,
        overflow: "hidden",
      }}
    >
      {children}
    </div>
  </div>
);

// ─── SearchBar ────────────────────────────────────────────────────────────────
export const SearchBar = ({ value, onChange, placeholder = "Поиск..." }) => (
  <div style={{ padding: "12px 16px", borderBottom: "0.5px solid #f0f0f0" }}>
    <input
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        width: "100%",
        maxWidth: 360,
        padding: "7px 12px",
        border: "0.5px solid #d0d0d0",
        borderRadius: 6,
        fontSize: 13,
        background: "#fafafa",
        color: "#111",
        outline: "none",
      }}
    />
  </div>
);

// ─── AlertError ──────────────────────────────────────────────────────────────
export const AlertError = ({ message, onClose }) => {
  if (!message) return null;
  return (
    <div
      style={{
        margin: "0 16px 12px",
        padding: "10px 14px",
        background: "#FCEBEB",
        borderRadius: 6,
        color: "#A32D2D",
        fontSize: 13,
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <span>{message}</span>
      <button
        onClick={onClose}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          color: "#A32D2D",
          fontSize: 18,
          lineHeight: 1,
        }}
      >
        ×
      </button>
    </div>
  );
};

// ─── FormGrid ─────────────────────────────────────────────────────────────────
export const FormGrid = ({ children, cols = 2 }) => (
  <div
    style={{
      display: "grid",
      gridTemplateColumns: `repeat(${cols}, 1fr)`,
      gap: "0 16px",
    }}
  >
    {children}
  </div>
);

// ─── ModalFooter ─────────────────────────────────────────────────────────────
export const ModalFooter = ({ onClose, onSave, saving }) => (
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
    <Btn onClick={onClose}>Отмена</Btn>
    <Btn variant="primary" onClick={onSave} disabled={saving}>
      {saving ? "Сохранение..." : "Сохранить"}
    </Btn>
  </div>
);
