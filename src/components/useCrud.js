import { useState, useEffect, useCallback } from "react";

/**
 * Generic CRUD hook.
 *
 * @param {object} apiObj  - object with { getAll, create, update, remove }
 * @param {string} idField - primary key field name, e.g. 'ID питомца'
 */
export function useCrud(apiObj, idField) {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [modal, setModal] = useState(null); // null | 'add' | 'edit'
  const [form, setForm] = useState({});
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const data = await apiObj.getAll();
      setRows(Array.isArray(data) ? data : []);
    } catch (e) {
      setError("Не удалось загрузить данные. Проверьте соединение с сервером.");
    } finally {
      setLoading(false);
    }
  }, [apiObj]);

  useEffect(() => {
    load();
  }, [load]);

  const openAdd = () => {
    setForm({});
    setModal("add");
  };
  const openEdit = (row) => {
    setForm({ ...row });
    setModal("edit");
  };
  const close = () => {
    setModal(null);
    setForm({});
  };
  const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const save = async () => {
    console.log("FORM:", form);
    console.log("ID FIELD:", idField);
    console.log("ID VALUE:", form[idField]);
    setSaving(true);
    setError("");
    try {
      if (modal === "edit") {
        await apiObj.update(form[idField], form);
      } else {
        await apiObj.create(form);
      }
      await load();
      close();
    } catch (e) {
      setError("Ошибка при сохранении: " + e.message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async (row, label = "эту запись") => {
    if (!confirm(`Удалить ${label}?`)) return;
    setError("");
    try {
      await apiObj.remove(row[idField]);
      await load();
    } catch (e) {
      setError("Ошибка при удалении: " + e.message);
    }
  };

  return {
    rows,
    loading,
    error,
    setError,
    modal,
    form,
    saving,
    openAdd,
    openEdit,
    close,
    change,
    save,
    remove,
    reload: load,
  };
}
