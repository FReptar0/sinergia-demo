// ─── HTTP Client for Cotizador Sinergia API ─────────────────

async function request(path, options = {}) {
  const { body, ...rest } = options;
  const config = { headers: { 'Content-Type': 'application/json' }, ...rest };
  if (body) config.body = JSON.stringify(body);
  const res = await fetch(path, config);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Request failed');
  }
  return res.json();
}

// ─── Budgets ─────────────────────────────────────────────────

export function fetchBudgets() {
  return request('/api/budgets');
}

export function fetchBudget(id) {
  return request(`/api/budgets/${id}`);
}

export function createBudget(data) {
  return request('/api/budgets', { method: 'POST', body: data });
}

export function updateBudget(id, data) {
  return request(`/api/budgets/${id}`, { method: 'PUT', body: data });
}

export function deleteBudget(id) {
  return request(`/api/budgets/${id}`, { method: 'DELETE' });
}

export function duplicateBudget(id, folio) {
  return request(`/api/budgets/${id}/duplicate`, { method: 'POST', body: { folio } });
}

// ─── Sections ────────────────────────────────────────────────

export function createSection(budgetId, data) {
  return request(`/api/budgets/${budgetId}/sections`, { method: 'POST', body: data });
}

export function updateSection(id, data) {
  return request(`/api/sections/${id}`, { method: 'PUT', body: data });
}

export function deleteSection(id) {
  return request(`/api/sections/${id}`, { method: 'DELETE' });
}

// ─── Items ───────────────────────────────────────────────────

export function createItem(sectionId, data) {
  return request(`/api/sections/${sectionId}/items`, { method: 'POST', body: data });
}

export function updateItem(id, data) {
  return request(`/api/items/${id}`, { method: 'PUT', body: data });
}

export function deleteItem(id) {
  return request(`/api/items/${id}`, { method: 'DELETE' });
}

// ─── Materials ───────────────────────────────────────────────

export function createMaterial(itemId, data) {
  return request(`/api/items/${itemId}/materials`, { method: 'POST', body: data });
}

export function updateMaterial(id, data) {
  return request(`/api/materials/${id}`, { method: 'PUT', body: data });
}

export function deleteMaterial(id) {
  return request(`/api/materials/${id}`, { method: 'DELETE' });
}

// ─── Catalog ─────────────────────────────────────────────────

export function searchCatalog(query) {
  return request(`/api/catalog/materials?q=${encodeURIComponent(query)}`);
}

// ─── Config ──────────────────────────────────────────────────

export function fetchCrewGroups() {
  return request('/api/config/crew-groups');
}

export function fetchMachinery() {
  return request('/api/config/machinery');
}

export function fetchGlobalConfig() {
  return request('/api/config/global');
}

export function updateCrewGroup(id, data) {
  return request(`/api/config/crew-groups/${id}`, { method: 'PUT', body: data });
}

export function updateCrewGroupMember(id, data) {
  return request(`/api/config/crew-group-members/${id}`, { method: 'PUT', body: data });
}

// ─── Catalog Management ─────────────────────────────────────

export function fetchCatalogMaterials(query, all) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (all) params.set('all', 'true');
  return request(`/api/catalog/materials?${params.toString()}`);
}

export function createCatalogMaterial(data) {
  return request('/api/catalog/materials', { method: 'POST', body: data });
}

export function updateCatalogMaterial(id, data) {
  return request(`/api/catalog/materials/${id}`, { method: 'PUT', body: data });
}

// ─── PDF ────────────────────────────────────────────────────

export async function fetchBudgetPdf(id, folio) {
  const res = await fetch(`/api/budgets/${id}/pdf`);
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(err.error || 'Error generating PDF');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `Presupuesto-${folio || id}.pdf`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
