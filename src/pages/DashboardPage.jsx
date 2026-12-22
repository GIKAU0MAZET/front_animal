import { useState, useEffect } from "react";
import { api } from "../api/index.js";

const StatCard = ({ label, value, icon, color = "#1D9E75" }) => (
  <div
    style={{
      background: "#fff",
      border: "0.5px solid #e8e8e8",
      borderRadius: 10,
      padding: "20px 22px",
      display: "flex",
      alignItems: "center",
      gap: 16,
    }}
  >
    <div
      style={{
        width: 48,
        height: 48,
        borderRadius: 10,
        background: color + "18",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: 22,
      }}
    >
      {icon}
    </div>
    <div>
      <div
        style={{
          fontSize: 26,
          fontWeight: 700,
          color: "#111",
          lineHeight: 1.1,
        }}
      >
        {value}
      </div>
      <div style={{ fontSize: 13, color: "#888", marginTop: 3 }}>{label}</div>
    </div>
  </div>
);

const Section = ({ title, children }) => (
  <div style={{ marginTop: 28 }}>
    <h3
      style={{ fontSize: 15, fontWeight: 600, color: "#333", marginBottom: 14 }}
    >
      {title}
    </h3>
    {children}
  </div>
);

export default function DashboardPage({ role }) {
  const [stats, setStats] = useState({
    animals: 0,
    adopters: 0,
    employees: 0,
    requests: 0,
    vaccinations: 0,
    procedures: 0,
  });
  const [recentAnimals, setRecentAnimals] = useState([]);
  const [recentRequests, setRecentRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const [
          animals,
          adopters,
          employees,
          requests,
          vaccinations,
          procedures,
        ] = await Promise.all([
          api.get("/animals"),
          api.get("/adopters"),
          api.get("/employees"),
          api.get("/requests"),
          api.get("/vaccinations"),
          api.get("/procedures"),
        ]);
        setStats({
          animals: Array.isArray(animals) ? animals.length : 0,
          adopters: Array.isArray(adopters) ? adopters.length : 0,
          employees: Array.isArray(employees) ? employees.length : 0,
          requests: Array.isArray(requests) ? requests.length : 0,
          vaccinations: Array.isArray(vaccinations) ? vaccinations.length : 0,
          procedures: Array.isArray(procedures) ? procedures.length : 0,
        });
        setRecentAnimals(
          Array.isArray(animals) ? animals.slice(-5).reverse() : [],
        );
        setRecentRequests(
          Array.isArray(requests) ? requests.slice(-5).reverse() : [],
        );
      } catch (e) {
        console.error("Dashboard load error", e);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const REQ_COLOR = {
    Новая: "#185FA5",
    "На рассмотрении": "#854F0B",
    Одобрена: "#3B6D11",
    Отклонена: "#A32D2D",
  };
  const REQ_BG = {
    Новая: "#E6F1FB",
    "На рассмотрении": "#FAEEDA",
    Одобрена: "#EAF3DE",
    Отклонена: "#FCEBEB",
  };
  const ANIMAL_COLOR = {
    Доступен: "#3B6D11",
    Усыновлён: "#185FA5",
    "На лечении": "#854F0B",
    Карантин: "#993C1D",
  };
  const ANIMAL_BG = {
    Доступен: "#EAF3DE",
    Усыновлён: "#E6F1FB",
    "На лечении": "#FAEEDA",
    Карантин: "#FAECE7",
  };

  if (loading)
    return (
      <div style={{ padding: 48, textAlign: "center", color: "#aaa" }}>
        Загрузка...
      </div>
    );

  const statCards = [
    {
      key: "animals",
      roles: ["admin", "director", "volunteer"],
      label: "Питомцев",
      value: stats.animals,
      icon: "🐾",
      color: "#1D9E75",
    },
    {
      key: "adopters",
      roles: ["admin", "director"],
      label: "Усыновителей",
      value: stats.adopters,
      icon: "👤",
      color: "#185FA5",
    },
    {
      key: "employees",
      roles: ["director"],
      label: "Сотрудников",
      value: stats.employees,
      icon: "👨‍💼",
      color: "#534AB7",
    },
    {
      key: "requests",
      roles: ["admin", "director"],
      label: "Заявок",
      value: stats.requests,
      icon: "📄",
      color: "#854F0B",
    },
    {
      key: "vaccinations",
      roles: ["admin", "director", "vet"],
      label: "Вакцинаций",
      value: stats.vaccinations,
      icon: "💉",
      color: "#3B6D11",
    },
    {
      key: "procedures",
      roles: ["admin", "director", "vet"],
      label: "Процедур",
      value: stats.procedures,
      icon: "🏥",
      color: "#A32D2D",
    },
  ];

  return (
    <div>
      <h2
        style={{
          fontSize: 22,
          fontWeight: 700,
          marginBottom: 22,
          color: "#111",
        }}
      >
        Главная панель
      </h2>

      {/* Stats grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: 14,
        }}
      >
        {statCards
          .filter((card) => card.roles.includes(role))
          .map((card) => (
            <StatCard
              key={card.key}
              label={card.label}
              value={card.value}
              icon={card.icon}
              color={card.color}
            />
          ))}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 24,
          marginTop: 28,
        }}
      >
        {/* Recent animals */}
        <Section title="Последние поступления">
          <div
            style={{
              background: "#fff",
              border: "0.5px solid #e8e8e8",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            {recentAnimals.length === 0 ? (
              <div
                style={{
                  padding: 24,
                  textAlign: "center",
                  color: "#bbb",
                  fontSize: 13,
                }}
              >
                Нет данных
              </div>
            ) : (
              recentAnimals.map((a, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "11px 16px",
                    borderBottom:
                      i < recentAnimals.length - 1
                        ? "0.5px solid #f0f0f0"
                        : "none",
                  }}
                >
                  <div>
                    <div
                      style={{ fontWeight: 500, fontSize: 14, color: "#111" }}
                    >
                      {a["Кличка питомца"] || "—"}
                    </div>
                    <div style={{ fontSize: 12, color: "#888", marginTop: 1 }}>
                      {a["Вид"]} · {a["Порода"] || "Порода не указана"}
                    </div>
                  </div>
                  {a["Статус"] && (
                    <span
                      style={{
                        background: ANIMAL_BG[a["Статус"]] || "#f0f0f0",
                        color: ANIMAL_COLOR[a["Статус"]] || "#555",
                        fontSize: 11,
                        fontWeight: 500,
                        padding: "2px 9px",
                        borderRadius: 20,
                      }}
                    >
                      {a["Статус"]}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </Section>

        {/* Recent requests */}
        <Section title="Последние заявки">
          <div
            style={{
              background: "#fff",
              border: "0.5px solid #e8e8e8",
              borderRadius: 10,
              overflow: "hidden",
            }}
          >
            {recentRequests.length === 0 ? (
              <div
                style={{
                  padding: 24,
                  textAlign: "center",
                  color: "#bbb",
                  fontSize: 13,
                }}
              >
                Нет данных
              </div>
            ) : (
              recentRequests.map((r, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    padding: "11px 16px",
                    borderBottom:
                      i < recentRequests.length - 1
                        ? "0.5px solid #f0f0f0"
                        : "none",
                  }}
                >
                  <div>
                    <div
                      style={{ fontWeight: 500, fontSize: 14, color: "#111" }}
                    >
                      Заявка №{r["Номер заявки"]}
                    </div>
                    <div style={{ fontSize: 12, color: "#888", marginTop: 1 }}>
                      Питомец ID: {r["ID питомца"]} ·{" "}
                      {r["Дата подачи"]
                        ? String(r["Дата подачи"]).slice(0, 10)
                        : "—"}
                    </div>
                  </div>
                  {r["Статус заявки"] && (
                    <span
                      style={{
                        background: REQ_BG[r["Статус заявки"]] || "#f0f0f0",
                        color: REQ_COLOR[r["Статус заявки"]] || "#555",
                        fontSize: 11,
                        fontWeight: 500,
                        padding: "2px 9px",
                        borderRadius: 20,
                      }}
                    >
                      {r["Статус заявки"]}
                    </span>
                  )}
                </div>
              ))
            )}
          </div>
        </Section>
      </div>
    </div>
  );
}
