const BASE = "/api";

async function request(method, path, body) {
  const token = localStorage.getItem("token");
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);

  const res = await fetch(`${BASE}${path}`, opts);

  if (res.status === 401) {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.reload();
    return;
  }

  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `HTTP ${res.status}`);
  }
  return res.json();
}

export const api = {
  get: (path) => request("GET", path),
  post: (path, body) => request("POST", path, body),
  put: (path, body) => request("PUT", path, body),
};

// ─── Entities ───────────────────────────────────────────────────────────────
export const animalsApi = {
  getAll: () => api.get("/animals"),
  create: (data) =>
    api.post("/animals", {
      shelterId: Number(data["ID приюта"]),
      nickname: data["Кличка питомца"],
      breed: data["Порода"],
      birthDate: data["Дата рождения"],
      gender: data["Пол"],
      arrivalDate: data["Дата поступления"],
      status: data["Статус"],
      photo: data["Фото"],
      species: data["Вид"],
    }),
  update: (id, data) =>
    api.put(`/animals/${id}`, {
      shelterId: Number(data["ID приюта"]),
      nickname: data["Кличка питомца"],
      breed: data["Порода"],
      birthDate: data["Дата рождения"],
      gender: data["Пол"],
      arrivalDate: data["Дата поступления"],
      status: data["Статус"],
      photo: data["Фото"],
      species: data["Вид"],
    }),
};

export const adoptersApi = {
  getAll: () => api.get("/adopters"),
  create: (data) => {
    return api.post("/adopters", {
      lastName: data["Фамилия усыновителя"],
      firstName: data["Имя усыновителя"],
      middleName: data["Отчество усыновителя"],
      address: data["Адрес проживания"],
      birthDate: data["Дата рождения"],
      phone: data["Контактный телефон"],
    });
  },
  update: (id, data) =>
    api.put(`/adopters/${id}`, {
      lastName: data["Фамилия усыновителя"],
      firstName: data["Имя усыновителя"],
      middleName: data["Отчество усыновителя"],
      address: data["Адрес проживания"],
      birthDate: data["Дата рождения"],
      phone: data["Контактный телефон"],
    }),
};

export const sheltersApi = {
  getAll: () => api.get("/shelters"),
  create: (data) => api.post("/shelters", data),
  update: (id, d) => api.put(`/shelters/${id}`, d),
};

export const employeesApi = {
  getAll: () => api.get("/employees"),
  create: (data) => api.post("/employees", data),
  update: (id, d) => api.put(`/employees/${id}`, d),
};

export const feedsApi = {
  getAll: () => api.get("/feeds"),

  create: (data) =>
    api.post("/feeds", {
      type: data["Тип корма"],
      name: data["Наименование корма"],
    }),

  update: (id, data) =>
    api.put(`/feeds/${id}`, {
      type: data["Тип корма"],
      name: data["Наименование корма"],
    }),
};

export const suppliersApi = {
  getAll: () => api.get("/suppliers"),
  create: (data) => api.post("/suppliers", data),
  update: (id, d) => api.put(`/suppliers/${id}`, d),
};

export const foodPurchasesApi = {
  getAll: () => api.get("/food-purchases"),

  create: (data) =>
    api.post("/food-purchases", {
      supplierId: data["ID поставщика"],
      feedId: data["ID корма"],
      shelterId: data["ID приюта"],
      weight: data["Вес"],
      pricePerKg: data["Цена за кг"],
      expiryDate: data["Срок годности"],
      purchaseDate: data["Дата закупки"],
    }),

  update: (id, data) =>
    api.put(`/food-purchases/${id}`, {
      supplierId: data["ID поставщика"],
      feedId: data["ID корма"],
      shelterId: data["ID приюта"],
      weight: data["Вес"],
      pricePerKg: data["Цена за кг"],
      expiryDate: data["Срок годности"],
      purchaseDate: data["Дата закупки"],
    }),
};

export const requestsApi = {
  getAll: () => api.get("/requests"),
  create: (data) =>
    api.post("/requests", {
      status: data["Статус заявки"],
      requestDate: data["Дата подачи"],
      petId: data["ID питомца"],
      adopterId: data["ID усыновителя"],
      employeeId: data["Табельный номер"],
      shelterId: data["ID приюта"],
    }),
  update: (id, data) =>
    api.put(`/requests/${id}`, {
      status: data["Статус заявки"],
    }),
};

export const medicalCardsApi = {
  getAll: () => api.get("/medical-cards"),
  create: (data) =>
    api
      .post("/medical-cards", {
        petId: data["ID питомца"] ? parseInt(data["ID питомца"]) : null,
        createdAt: data["Дата создания"],
      })
      .catch((e) => {
        if (e.message.includes("unique"))
          throw new Error("У этого питомца уже есть медицинская карта");
        throw e;
      }),
  update: (id, d) =>
    api.put(`/medical-cards/${id}`, {
      petId: d["ID питомца"] ? parseInt(d["ID питомца"]) : null,
      createdAt: d["Дата создания"],
    }),
};

export const vaccinationsApi = {
  getAll: () => api.get("/vaccinations"),

  create: (d) =>
    api.post("/vaccinations", {
      medicalCardId: Number(d["ID карты"]),
      name: d["Название вакцинации"],
      planDate: d["Дата_план"],
      actualDate: d["Дата проведения"] || null,
      executorId: Number(d["Исполнитель"]) || null,
      status: d["Статус"],
    }),

  update: (id, d) =>
    api.put(`/vaccinations/${id}`, {
      name: d["Название вакцинации"],
      planDate: d["Дата_план"],
      actualDate: d["Дата проведения"] || null,
      executorId: Number(d["Исполнитель"]) || null,
      status: d["Статус"],
    }),
};

export const proceduresApi = {
  getAll: () => api.get("/procedures"),

  create: (d) =>
    api.post("/procedures", {
      medicalCardId: Number(d["ID карты"]),
      petId: Number(d["ID питомца"]),
      name: d["Название процедуры"],
      planDate: d["Дата_план"],
      actualDate: d["Дата проведения"] || null,
      executorId: Number(d["Исполнитель"]) || null,
      status: d["Статус"],
    }),

  update: (id, d) =>
    api.put(`/procedures/${id}`, {
      name: d["Название процедуры"],
      planDate: d["Дата_план"],
      actualDate: d["Дата проведения"] || null,
      executorId: Number(d["Исполнитель"]) || null,
      status: d["Статус"],
    }),
};

export const feedingApi = {
  getAll: () => api.get("/feeding"),
  create: (data) =>
    api.post("/feeding", {
      petId: parseInt(data["ID питомца"]),
      feedId: parseInt(data["ID корма"]),
      amount: parseFloat(data["Использовано корма"]),
      date: data["Дата кормления"],
    }),
  update: (id, d) =>
    api.put(`/feeding/${id}`, {
      amount: parseFloat(d["Использовано корма"]),
      date: d["Дата кормления"],
    }),
  remove: (id) => api.delete(`/feeding/${id}`),
};
