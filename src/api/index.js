const BASE = '/api'

async function request(method, path, body) {
  const token = localStorage.getItem('token')
  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const opts = { method, headers }
  if (body) opts.body = JSON.stringify(body)

  const res = await fetch(`${BASE}${path}`, opts)

  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    window.location.reload()
    return
  }

  if (!res.ok) {
    const err = await res.text()
    throw new Error(err || `HTTP ${res.status}`)
  }
  return res.json()
}

export const api = {
  get:    (path)       => request('GET',    path),
  post:   (path, body) => request('POST',   path, body),
  put:    (path, body) => request('PUT',    path, body),
  delete: (path)       => request('DELETE', path),
}

// ─── Entities ───────────────────────────────────────────────────────────────
export const animalsApi = {
  getAll:  ()       => api.get('/animals'),
  create:  (data)   => api.post('/animals', data),
  update:  (id, d)  => api.put(`/animals/${id}`, d),
  remove:  (id)     => api.delete(`/animals/${id}`),
}

export const adoptersApi = {
  getAll:  ()       => api.get('/adopters'),
  create:  (data)   => api.post('/adopters', data),
  update:  (id, d)  => api.put(`/adopters/${id}`, d),
  remove:  (id)     => api.delete(`/adopters/${id}`),
}

export const sheltersApi = {
  getAll:  ()       => api.get('/shelters'),
  create:  (data)   => api.post('/shelters', data),
  update:  (id, d)  => api.put(`/shelters/${id}`, d),
  remove:  (id)     => api.delete(`/shelters/${id}`),
}

export const employeesApi = {
  getAll:  ()       => api.get('/employees'),
  create:  (data)   => api.post('/employees', data),
  update:  (id, d)  => api.put(`/employees/${id}`, d),
  remove:  (id)     => api.delete(`/employees/${id}`),
}

export const feedsApi = {
  getAll:  ()       => api.get('/feeds'),
  create:  (data)   => api.post('/feeds', data),
  update:  (id, d)  => api.put(`/feeds/${id}`, d),
  remove:  (id)     => api.delete(`/feeds/${id}`),
}

export const suppliersApi = {
  getAll:  ()       => api.get('/suppliers'),
  create:  (data)   => api.post('/suppliers', data),
  update:  (id, d)  => api.put(`/suppliers/${id}`, d),
  remove:  (id)     => api.delete(`/suppliers/${id}`),
}

export const foodPurchasesApi = {
  getAll:  ()       => api.get('/food-purchases'),
  create:  (data)   => api.post('/food-purchases', data),
  update:  (id, d)  => api.put(`/food-purchases/${id}`, d),
  remove:  (id)     => api.delete(`/food-purchases/${id}`),
}

export const requestsApi = {
  getAll:  ()       => api.get('/requests'),
  create:  (data)   => api.post('/requests', data),
  update:  (id, d)  => api.put(`/requests/${id}`, d),
  remove:  (id)     => api.delete(`/requests/${id}`),
}

export const medicalCardsApi = {
  getAll:  ()       => api.get('/medical-cards'),
  create:  (data)   => api.post('/medical-cards', data),
  update:  (id, d)  => api.put(`/medical-cards/${id}`, d),
  remove:  (id)     => api.delete(`/medical-cards/${id}`),
}

export const vaccinationsApi = {
  getAll:  ()       => api.get('/vaccinations'),
  create:  (data)   => api.post('/vaccinations', data),
  update:  (id, d)  => api.put(`/vaccinations/${id}`, d),
  remove:  (id)     => api.delete(`/vaccinations/${id}`),
}

export const proceduresApi = {
  getAll:  ()       => api.get('/procedures'),
  create:  (data)   => api.post('/procedures', data),
  update:  (id, d)  => api.put(`/procedures/${id}`, d),
  remove:  (id)     => api.delete(`/procedures/${id}`),
}
