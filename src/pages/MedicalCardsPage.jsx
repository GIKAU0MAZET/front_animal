import { useState, useEffect } from "react";
import { medicalCardsApi, animalsApi, api } from "../api/index.js";
import { useCrud } from "../components/useCrud.js";
import {
  Modal,
  FormField,
  Input,
  Select,
  DataTable,
  PageShell,
  AlertError,
  FormGrid,
  ModalFooter,
} from "../components/UI.jsx";

export default function MedicalCardsPage() {
  const crud = useCrud(medicalCardsApi, "ID карты");
  const [animals, setAnimals] = useState([]);
  const [freeAnimals, setFreeAnimals] = useState([]);

  useEffect(() => {
    Promise.all([
      animalsApi.getAll(),
      api.get("/medical-cards"), // тот же эндпоинт
    ])
      .then(([a, cards]) => {
        const animalsList = Array.isArray(a) ? a : [];
        const cardsList = Array.isArray(cards) ? cards : [];

        console.log("Первая карта:", cardsList[0]); // посмотри поля

        // Пробуем оба варианта названия поля
        const takenIds = new Set(
          cardsList
            .map((c) => String(c["ID питомца"] ?? c["id питомца"] ?? ""))
            .filter(Boolean),
        );

        console.log("takenIds:", [...takenIds]);

        setAnimals(animalsList);
        setFreeAnimals(
          animalsList.filter((a) => !takenIds.has(String(a["ID питомца"]))),
        );
      })
      .catch(() => {});
  }, [crud.rows]);

  const getAnimal = (id) => animals.find((a) => a["ID питомца"] == id);

  const finalColumns = [
    { key: "ID карты", label: "ID карты" },
    {
      key: "ID питомца",
      label: "Питомец",
      render: (id, row) => {
        if (row["Кличка питомца"]) {
          return (
            <div>
              <div style={{ fontWeight: 500, color: "#111" }}>
                {row["Кличка питомца"]}
              </div>
              <div style={{ fontSize: 11, color: "#888", marginTop: 1 }}>
                {row["Вид"] || ""}
              </div>
            </div>
          );
        }
        const a = getAnimal(id);
        if (!a) return <span style={{ color: "#aaa" }}>ID {id}</span>;
        return (
          <div>
            <div style={{ fontWeight: 500, color: "#111" }}>
              {a["Кличка питомца"]}
            </div>
            <div style={{ fontSize: 11, color: "#888", marginTop: 1 }}>
              {a["Вид"]} · {a["Порода"] || "порода не указана"}
            </div>
          </div>
        );
      },
    },
    {
      key: "Дата создания",
      label: "Дата создания",
      render: (v) => (v ? String(v).slice(0, 10) : "—"),
    },
  ];

  const f = crud.form;
  const c = crud.change;

  return (
    <PageShell title="Медицинские карты" onAdd={crud.openAdd}>
      <AlertError message={crud.error} onClose={() => crud.setError("")} />
      <DataTable
        columns={finalColumns}
        rows={crud.rows}
        onEdit={crud.openEdit}
        loading={crud.loading}
      />

      <Modal
        open={!!crud.modal}
        onClose={crud.close}
        title={
          crud.modal === "edit" ? "Редактировать карту" : "Создать медкарту"
        }
      >
        <FormGrid>
          <FormField label="Питомец">
            <Select
              value={f["ID питомца"] || ""}
              onChange={(e) => c("ID питомца", e.target.value)}
            >
              <option value="">— Выберите питомца —</option>
              {(crud.modal === "add" ? freeAnimals : animals).map((a) => (
                <option key={a["ID питомца"]} value={a["ID питомца"]}>
                  {a["Кличка питомца"]} ({a["Вид"]}
                  {a["Порода"] ? `, ${a["Порода"]}` : ""})
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Дата создания">
            <Input
              type="date"
              value={f["Дата создания"] || ""}
              onChange={(e) => c("Дата создания", e.target.value)}
            />
          </FormField>
        </FormGrid>
        <ModalFooter
          onClose={crud.close}
          onSave={crud.save}
          saving={crud.saving}
        />
      </Modal>
    </PageShell>
  );
}
