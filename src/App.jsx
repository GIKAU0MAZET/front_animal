import { useState, useEffect } from "react";
import LoginPage from "./pages/LoginPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import AnimalsPage from "./pages/AnimalsPage.jsx";
import AdoptersPage from "./pages/AdoptersPage.jsx";
import RequestsPage from "./pages/RequestsPage.jsx";
import SheltersPage from "./pages/SheltersPage.jsx";
import EmployeesPage from "./pages/EmployeesPage.jsx";
import FeedsPage from "./pages/FeedsPage.jsx";
import SuppliersPage from "./pages/SuppliersPage.jsx";
import FoodPurchasesPage from "./pages/FoodPurchasesPage.jsx";
import MedicalCardsPage from "./pages/MedicalCardsPage.jsx";
import VaccinationsPage from "./pages/VaccinationsPage.jsx";
import ProceduresPage from "./pages/ProceduresPage.jsx";
import ReportsPage from "./pages/ReportsPage.jsx";
import ContractsPage from "./pages/ContractsPage.jsx";

// Какие роли видят пункт меню
const NAV_GROUPS = [
  {
    label: "Основное",
    items: [
      {
        id: "dashboard",
        label: "Главная",
        icon: "🏠",
        page: DashboardPage,
        roles: ["admin", "director", "vet", "volunteer"],
      },
      {
        id: "animals",
        label: "Питомцы",
        icon: "🐾",
        page: AnimalsPage,
        roles: ["admin", "director", "vet"],
      },
      {
        id: "adopters",
        label: "Усыновители",
        icon: "👤",
        page: AdoptersPage,
        roles: ["admin", "director"],
      },
      {
        id: "requests",
        label: "Заявки",
        icon: "📄",
        page: RequestsPage,
        roles: ["admin", "director"],
      },
      {
        id: "reports",
        label: "Отчёты",
        icon: "📊",
        page: ReportsPage,
        roles: ["admin", "director"],
      },
      {
        id: "contracts",
        label: "Договоры",
        icon: "📋",
        page: ContractsPage,
        roles: ["admin", "director"],
      },
    ],
  },
  {
    label: "Персонал",
    items: [
      {
        id: "employees",
        label: "Сотрудники",
        icon: "👨‍💼",
        page: EmployeesPage,
        roles: ["director"],
      },
      {
        id: "shelters",
        label: "Приюты",
        icon: "🏡",
        page: SheltersPage,
        roles: ["admin", "director"],
      },
    ],
  },
  {
    label: "Медицина",
    items: [
      {
        id: "medical-cards",
        label: "Медкарты",
        icon: "🩺",
        page: MedicalCardsPage,
        roles: ["admin", "director", "vet"],
      },
      {
        id: "vaccinations",
        label: "Вакцинации",
        icon: "💉",
        page: VaccinationsPage,
        roles: ["admin", "director", "vet"],
      },
      {
        id: "procedures",
        label: "Процедуры",
        icon: "🏥",
        page: ProceduresPage,
        roles: ["admin", "director", "vet"],
      },
    ],
  },
  {
    label: "Логистика",
    items: [
      {
        id: "feeds",
        label: "Корма",
        icon: "🥫",
        page: FeedsPage,
        roles: ["admin", "director", "volunteer"],
      },
      {
        id: "suppliers",
        label: "Поставщики",
        icon: "🚚",
        page: SuppliersPage,
        roles: ["director"],
      },
      {
        id: "food-purchases",
        label: "Закупки",
        icon: "📦",
        page: FoodPurchasesPage,
        roles: ["admin", "director"],
      },
    ],
  },
];

const ROLE_LABEL = {
  admin: "Администратор",
  director: "Директор",
  vet: "Ветеринар",
  volunteer: "Волонтёр",
};
const ROLE_COLOR = {
  admin: "#0F6E56",
  director: "#534AB7",
  vet: "#185FA5",
  volunteer: "#854F0B",
};

export default function App() {
  const [user, setUser] = useState(null);
  const [active, setActive] = useState("dashboard");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      fetch("/api/auth/me", { headers: { Authorization: `Bearer ${token}` } })
        .then((r) => (r.ok ? r.json() : null))
        .then((data) => {
          if (data?.user) setUser(data.user);
        })
        .catch(() => {})
        .finally(() => setReady(true));
    } else {
      setReady(true);
    }
  }, []);

  const handleLogin = (u) => {
    setUser(u);
    setActive("dashboard");
  };
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  };

  if (!ready)
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: "#aaa",
        }}
      >
        Загрузка...
      </div>
    );

  if (!user) return <LoginPage onLogin={handleLogin} />;

  const visibleGroups = NAV_GROUPS.map((g) => ({
    ...g,
    items: g.items.filter((i) => i.roles.includes(user.role)),
  })).filter((g) => g.items.length > 0);

  const allItems = visibleGroups.flatMap((g) => g.items);
  const current = allItems.find((i) => i.id === active) || allItems[0];
  const Page = current?.page;

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      {/* Sidebar */}
      <aside
        style={{
          width: 224,
          flexShrink: 0,
          background: "#fff",
          borderRight: "0.5px solid #e8e8e8",
          display: "flex",
          flexDirection: "column",
          overflowY: "auto",
        }}
      >
        <div
          style={{
            padding: "18px 18px 14px",
            borderBottom: "0.5px solid #f0f0f0",
          }}
        >
          <div style={{ fontSize: 17, fontWeight: 700, color: "#0F6E56" }}>
            🐾 Приют
          </div>
          <div style={{ fontSize: 11, color: "#aaa", marginTop: 2 }}>
            Система управления
          </div>
        </div>

        <nav style={{ flex: 1, padding: "8px 0" }}>
          {visibleGroups.map((group) => (
            <div key={group.label} style={{ marginBottom: 4 }}>
              <div
                style={{
                  fontSize: 10,
                  fontWeight: 600,
                  color: "#bbb",
                  letterSpacing: "0.6px",
                  textTransform: "uppercase",
                  padding: "10px 18px 4px",
                }}
              >
                {group.label}
              </div>
              {group.items.map((item) => {
                const isActive = active === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActive(item.id)}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 9,
                      width: "100%",
                      padding: "8px 18px",
                      background: isActive ? "#E1F5EE" : "transparent",
                      border: "none",
                      borderLeft: isActive
                        ? "3px solid #1D9E75"
                        : "3px solid transparent",
                      cursor: "pointer",
                      fontSize: 13,
                      fontWeight: isActive ? 600 : 400,
                      color: isActive ? "#0F6E56" : "#444",
                      textAlign: "left",
                    }}
                    onMouseEnter={(e) => {
                      if (!isActive)
                        e.currentTarget.style.background = "#f5f5f5";
                    }}
                    onMouseLeave={(e) => {
                      if (!isActive)
                        e.currentTarget.style.background = "transparent";
                    }}
                  >
                    <span style={{ fontSize: 14 }}>{item.icon}</span>
                    {item.label}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        {/* User */}
        <div
          style={{
            padding: "12px 16px",
            borderTop: "0.5px solid #f0f0f0",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#222" }}>
              {user.username}
            </div>
            <div
              style={{
                fontSize: 11,
                color: ROLE_COLOR[user.role] || "#888",
                fontWeight: 500,
              }}
            >
              {ROLE_LABEL[user.role] || user.role}
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Выйти"
            style={{
              background: "none",
              border: "0.5px solid #e0e0e0",
              borderRadius: 6,
              cursor: "pointer",
              padding: "5px 8px",
              fontSize: 14,
              color: "#999",
            }}
          >
            ↩
          </button>
        </div>
      </aside>

      {/* Main */}
      <main
        style={{
          flex: 1,
          overflowY: "auto",
          background: "#f7f8fa",
          padding: 28,
        }}
      >
        {/* Передаём роль в страницу — чтобы скрывать кнопки */}
        {Page ? <Page role={user.role} /> : null}
      </main>
    </div>
  );
}
