# TODO — Fricciones Excel vs App

Tracking de mejoras para paridad con el flujo Excel del Ing. Omar.
Ordenado por prioridad de impacto en la demo.

---

## Fase 1: Criticas (Omar lo va a intentar y no va a poder)

- [x] **1. Eliminar concepto individual**
  - Boton "Eliminar Concepto" en panel expandido de BudgetItem
  - ConfirmDialog con variant "danger"
  - `deleteItem()` → `onMutate()`

- [x] **2. Feedback de guardado (toast)**
  - `Toast.jsx` con ToastProvider (Context API)
  - Auto-dismiss 2.5s, iconos, apilable
  - Integrado en `BudgetEditorPage` — todas las mutaciones muestran "Guardado"

- [x] **3. Cambiar estado del presupuesto**
  - `<select>` estilizado como badge con colores dinamicos
  - Opciones: Borrador, Enviado, Aprobado, Rechazado

- [x] **4. Editar vigencia y garantia en el editor**
  - InlineEdit para `validity_days` ("X dias") y `warranty_years` ("X ano/anos")
  - Campos agregados al grid de datos generales

## Fase 2: Mejoras de UX (mejoran la impresion en demo)

- [ ] **5. Confirmar eliminacion de material**
  - Agregar ConfirmDialog antes de borrar un material
  - Actualmente se borra al instante sin confirmacion
  - Archivo: `MaterialsTable.jsx`

- [ ] **6. Reordenar conceptos y secciones**
  - Implementar drag-and-drop o botones arriba/abajo
  - Backend ya soporta `display_order` en sections, items, materials
  - Archivos: `BudgetSection.jsx`, `BudgetItem.jsx`, `BudgetEditor.jsx`

- [ ] **7. Toggle "INSUMOS" en materiales**
  - Agregar checkbox o toggle para marcar un material como `is_supplies`
  - Backend ya soporta el campo `is_supplies`
  - Archivo: `MaterialsTable.jsx`

## Fase 3: Funcionalidad completa (post-demo)

- [ ] **8. Undo/deshacer cambios**
  - Implementar historial de cambios o snapshot antes de edicion
  - Permitir revertir ultima accion
  - Complejidad alta

- [ ] **9. Pantalla de configuracion de cuadrillas (SALAR)**
  - UI para editar GP1-GP6: composicion, salarios, horas/dia
  - Mostrar FASAR y costo/hora calculado
  - Backend ya tiene endpoints de config

- [ ] **10. Gestion de catalogo de materiales**
  - UI para agregar, editar, desactivar materiales del catalogo
  - Actualmente solo se puede buscar, no gestionar
  - Backend ya tiene `POST/PUT /api/catalog/materials`

- [ ] **11. Generacion PDF server-side**
  - Endpoint `GET /api/budgets/:id/pdf`
  - Replicar formato de vista previa
  - Actualmente usa `window.print()` del navegador

---

## Notas

- Items 1-4 son los que atacamos primero (Fase 1)
- Items 5-7 mejoran la experiencia pero no bloquean la demo
- Items 8-11 son post-demo, funcionalidad completa
- El item 2 (undo) es complejo; para la demo basta con el toast de guardado
