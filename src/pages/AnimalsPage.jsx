import { useState } from "react";
import { animalsApi } from "../api/index.js";
import { useCrud } from "../components/useCrud.js";
import { can } from "../permissions.js";
import {
  Badge,
  Modal,
  FormField,
  Input,
  Select,
  Btn,
  DataTable,
  PageShell,
  SearchBar,
  AlertError,
  FormGrid,
  ModalFooter,
} from "../components/UI.jsx";

const STATUS_COLOR = {
  Доступен: "green",
  Усыновлён: "blue",
  "На лечении": "amber",
  Карантин: "coral",
};

export default function AnimalsPage({ role }) {
  const canAdd = can(role, "animals", "add");
  const canEdit = can(role, "animals", "edit");
  const crud = useCrud(animalsApi, "ID питомца");
  const [search, setSearch] = useState("");

  const handleEdit = (row) => {
    if (!canEdit) return;
    crud.openEdit(row);
  };

  const filtered = crud.rows.filter((r) =>
    [r["Кличка питомца"], r["Порода"], r["Вид"], r["Статус"]]
      .join(" ")
      .toLowerCase()
      .includes(search.toLowerCase()),
  );

  const columns = [
    { key: "ID питомца", label: "ID" },
    { key: "Кличка питомца", label: "Кличка" },
    { key: "Вид", label: "Вид" },
    { key: "Порода", label: "Порода" },
    { key: "Пол", label: "Пол" },
    {
      key: "Дата рождения",
      label: "Дата рождения",
      render: (v) => (v ? String(v).slice(0, 10) : "—"),
    },
    {
      key: "Дата поступления",
      label: "Поступил",
      render: (v) => (v ? String(v).slice(0, 10) : "—"),
    },
    {
      key: "Статус",
      label: "Статус",
      render: (v) =>
        v ? <Badge color={STATUS_COLOR[v] || "gray"}>{v}</Badge> : "—",
    },
  ];

  const f = crud.form;
  const c = crud.change;
  console.log("ROLE:", role);
  console.log("CAN EDIT:", can(role, "animals", "edit"));

  return (
    <PageShell title="Питомцы" onAdd={crud.openAdd} canAdd={canAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError("")} />
      <SearchBar
        value={search}
        onChange={setSearch}
        placeholder="Поиск по кличке, виду, породе, статусу..."
      />
      <DataTable
        columns={columns}
        rows={filtered}
        onEdit={handleEdit}
        loading={crud.loading}
        canEdit={canEdit}
      />

      <Modal
        open={!!crud.modal}
        onClose={crud.close}
        title={
          crud.modal === "edit" ? "Редактировать питомца" : "Добавить питомца"
        }
      >
        <FormGrid>
          <FormField label="Кличка">
            <Input
              value={f["Кличка питомца"] || ""}
              onChange={(e) => c("Кличка питомца", e.target.value)}
            />
          </FormField>
          <FormField label="Вид">
            <Select
              value={f["Вид"] || ""}
              onChange={(e) => c("Вид", e.target.value)}
            >
              <option value="">— Выберите —</option>
              <option>Собака</option>
              <option>Кошка</option>
            </Select>
          </FormField>
          <FormField label="Порода">
            <Input
              value={f["Порода"] || ""}
              onChange={(e) => c("Порода", e.target.value)}
            />
          </FormField>
          <FormField label="Пол">
            <Select
              value={f["Пол"] || ""}
              onChange={(e) => c("Пол", e.target.value)}
            >
              <option value="">— Выберите —</option>
              <option>Мужской</option>
              <option>Женский</option>
            </Select>
          </FormField>
          <FormField label="Дата рождения">
            <Input
              type="date"
              value={f["Дата рождения"] || ""}
              onChange={(e) => c("Дата рождения", e.target.value)}
            />
          </FormField>
          <FormField label="Дата поступления">
            <Input
              type="date"
              value={f["Дата поступления"] || ""}
              onChange={(e) => c("Дата поступления", e.target.value)}
            />
          </FormField>
        </FormGrid>
        <FormField label="Статус">
          <Select
            value={f["Статус"] || ""}
            onChange={(e) => c("Статус", e.target.value)}
          >
            <option value="">— Выберите —</option>
            <option>В приюте</option>
            <option>Усыновлён</option>
            <option>В заявке</option>
          </Select>
        </FormField>
        <FormField label="ID приюта">
          <Input
            type="number"
            value={f["ID приюта"] || ""}
            onChange={(e) => c("ID приюта", e.target.value)}
          />
        </FormField>
        <FormField label="Фото (URL)">
          <Input
            value={f["Фото"] || ""}
            onChange={(e) => c("Фото", e.target.value)}
            placeholder="https://..."
          />
        </FormField>
        <ModalFooter
          onClose={crud.close}
          onSave={crud.save}
          saving={crud.saving}
        />
      </Modal>
    </PageShell>
  );
}
