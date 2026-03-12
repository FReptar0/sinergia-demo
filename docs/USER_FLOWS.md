# USER_FLOWS — Flujos de Usuario del Cotizador Sinergia

## Contexto

Usuario principal: **Ing. Omar Domínguez Ibarra** — Ingeniero eléctrico con 15+ años de experiencia. No es desarrollador. Usa Excel a diario. Necesita una interfaz que sea más rápida que su Excel, no más compleja.

---

## Flujo 1: Ver Dashboard de Presupuestos

**Trigger:** Omar abre la aplicación.

**Pasos:**
1. Se muestra la lista de presupuestos existentes en formato tabla.
2. Cada fila muestra: Folio, Cliente, Descripción de Obra (truncada), Fecha, Total, Estado (Borrador/Enviado/Aprobado/Rechazado).
3. Omar puede filtrar por cliente o estado.
4. Omar puede hacer clic en un presupuesto para abrirlo.
5. Botón "Nuevo Presupuesto" prominente en la esquina superior.

**Estado final:** Omar ve todos sus presupuestos de un vistazo y puede acceder a cualquiera.

---

## Flujo 2: Crear Nuevo Presupuesto

**Trigger:** Omar hace clic en "Nuevo Presupuesto".

**Pasos:**
1. Se abre un modal o pantalla con el formulario de datos generales:
   - Folio (auto-sugerido, editable). Formato: número secuencial o alfanumérico.
   - Fecha (default: hoy).
   - Cliente (campo de texto con autocompletado de clientes anteriores).
   - Descripción de la obra (textarea).
2. Sección de condiciones comerciales (colapsable, con defaults):
   - Tiempo de entrega: texto libre. Default: vacío.
   - Vigencia: número de días. Default: 30.
   - Garantía: años. Default: 2.
   - Condiciones de pago: textarea. Default: "63% ANTICIPO X MATERIALES Y EQUIPOS AL ORDENAR Y RESTO VS ENTREGA A SATISFACCION DEL CLIENTE."
3. % INDUTIFIN default para este presupuesto. Default: 40.
4. Omar hace clic en "Crear Presupuesto".
5. Se crea el presupuesto y se redirige al editor de presupuesto (Flujo 3).

**Estado final:** Presupuesto creado en estado "Borrador" con datos generales.

---

## Flujo 3: Editar Presupuesto (Pantalla Principal de Trabajo)

**Trigger:** Omar abre un presupuesto existente o acaba de crear uno nuevo.

**Layout de la pantalla:**
- **Header:** Folio, Cliente, Descripción (editables inline). Totales en tiempo real (Subtotal, IVA, Total).
- **Cuerpo:** Lista de secciones, cada una expandible/colapsable, con sus conceptos dentro.
- **Sidebar derecha (opcional):** Resumen de costos por sección.
- **Footer:** Botones de acción: "Vista Previa", "Exportar PDF", "Guardar".

### Sub-flujo 3a: Agregar Sección

1. Omar hace clic en "Agregar Sección" (botón al final de la lista de secciones).
2. Se crea una nueva sección con campo de nombre editable inline.
3. Omar escribe el nombre (ej: "INSTALACION ELECTRICA 220 V").
4. La sección aparece vacía, lista para agregar conceptos.

### Sub-flujo 3b: Agregar Concepto

1. Dentro de una sección, Omar hace clic en "Agregar Concepto".
2. Se expande un formulario inline o un panel lateral con:
   - **Descripción** (textarea grande — las descripciones son largas, ~200 chars).
   - **Unidad** (dropdown: PZA, SERV, LOTE, M, ML, M2, M3, KG, GLOBAL).
   - **Cantidad** (numérico).
   - **Mano de obra:**
     - Grupo de cuadrilla (dropdown: GP1-GP6 con descripción).
     - Horas estimadas por unidad.
   - **Maquinaria** (colapsable — la mayoría de conceptos no usa):
     - Tipo (dropdown: Mq1-Mq4 con nombre).
     - Horas por unidad.
   - **% INDUTIFIN** (numérico, pre-llenado con el default del presupuesto).
3. Al lado derecho o abajo, se muestra en tiempo real:
   - Costo materiales: $X (se actualiza cuando se agregan materiales)
   - Costo mano de obra: $X (horas × tarifa del grupo seleccionado)
   - Costo maquinaria: $X
   - **Costo Unitario Integrado: $X**
   - **Precio Venta Unitario: $X** (CUI × (1 + INDUTIFIN%))
   - **Precio Venta Total: $X** (P.V.U. × Cantidad)

### Sub-flujo 3c: Gestionar Materiales de un Concepto

1. Dentro de un concepto expandido, hay una tabla de materiales.
2. Cada fila: Descripción | Cantidad | Costo Unitario | Total (calculado).
3. Omar puede:
   - **Agregar material desde catálogo:** Campo con autocompletado que busca en el catálogo de materiales. Al seleccionar, se pre-llena descripción y costo unitario. Omar solo ajusta cantidad.
   - **Agregar material nuevo:** Fila vacía donde escribe descripción, cantidad y costo. Al guardar, se ofrece "¿Agregar al catálogo?".
   - **Editar inline:** Cualquier celda es editable con clic.
   - **Eliminar:** Botón X en cada fila.
   - **Reordenar:** Drag & drop de filas.
4. Al final de la tabla: fila de "INSUMOS" (siempre presente, editable).
5. El total de materiales se actualiza en tiempo real y propaga al CUI.

### Sub-flujo 3d: Reordenar Conceptos y Secciones

1. Omar puede drag & drop secciones para cambiar su orden.
2. Dentro de cada sección, puede drag & drop conceptos.
3. Los números de concepto (Cs) se recalculan automáticamente.

---

## Flujo 4: Vista Previa del Presupuesto

**Trigger:** Omar hace clic en "Vista Previa" desde el editor.

**Pasos:**
1. Se abre un modal o nueva pestaña con el presupuesto renderizado como documento formal.
2. El formato replica el PDF actual de Sinergia:
   - Logo Sinergia arriba-izquierda.
   - "PRESUPUESTO No: [folio]" y "FECHA: [fecha]" arriba-derecha.
   - "CLIENTE: [nombre]".
   - Descripción del trabajo.
   - Tabla de conceptos agrupados por sección:
     - Sección como fila de encabezado con subtotal a la derecha.
     - Cada concepto: Cs | Descripción | Unidad | Cantidad | P. Unitario | P. Total.
   - Línea de separación.
   - SUBTOTAL.
   - Texto: "CANTIDAD CON LETRA: SON [total en letra] M.N."
   - I.V.A.
   - TOTAL.
   - Condiciones (tiempos, vigencia, garantía, condiciones de pago).
   - "ATENTAMENTE" + Nombre del ingeniero.
3. Omar puede cerrar la vista previa y volver al editor.

**Nota:** Los conceptos con cantidad = 0 NO aparecen en la vista previa. Las secciones sin conceptos activos tampoco.

---

## Flujo 5: Exportar a PDF

**Trigger:** Omar hace clic en "Exportar PDF" desde el editor o la vista previa.

**Pasos:**
1. Se genera un PDF server-side con el mismo formato de la vista previa.
2. El PDF se descarga automáticamente con nombre: `[folio]_-_[CLIENTE]_[DESCRIPCION_CORTA].pdf`.
3. (Futuro: opción de enviar por email directamente).

---

## Flujo 6: Configurar Cuadrillas (Panel de Configuración)

**Trigger:** Omar accede desde un menú de configuración o ícono de engranaje.

**Pasos:**
1. Se muestra la lista de cuadrillas (GP1-GP6).
2. Cada cuadrilla es expandible y muestra:
   - Nombre/código.
   - Descripción de composición.
   - Tabla de miembros: Rol | Salario Catorcenal | Días Periodo | Cantidad.
   - Horas de jornada.
   - **Costo por hora calculado** (en tiempo real).
3. Omar puede editar salarios, composición de cuadrillas, o crear nuevas.
4. El FASAR se muestra arriba con sus componentes editables.
5. Al cambiar cualquier valor, se recalculan todos los costos por hora y se propaga a los presupuestos afectados.

---

## Flujo 7: Configurar Costos Indirectos

**Trigger:** Omar accede desde configuración.

**Pasos:**
1. Se muestra un formulario organizado en las mismas secciones que la hoja INDIR:
   - a) Admin Central: Personal, Depreciaciones, Servicios externos, Gastos oficina.
   - b) Admin Campo: Personal, Depreciaciones, Fletes, Gastos oficina, Trabajos previos.
   - c) Seguros y Fianzas.
2. Campos de duración (meses admin, meses obra).
3. Financiamiento % y Utilidad %.
4. Resumen con INDUTIFIN calculado.
5. Nota: "Este panel es para respaldo documental. El % INDUTIFIN comercial se define por concepto en cada presupuesto."

---

## Flujo 8: Gestionar Catálogo de Materiales

**Trigger:** Omar accede desde configuración o al buscar materiales en un concepto.

**Pasos:**
1. Lista de materiales con búsqueda y filtros por categoría.
2. Cada material: Nombre | Categoría | Costo Unitario Default | Proveedor.
3. Omar puede agregar, editar, o desactivar materiales.
4. Los materiales se pueden importar desde conceptos de presupuestos anteriores.
5. Al agregar un material a un concepto, el catálogo se sugiere primero.

---

## Flujo 9: Duplicar Presupuesto

**Trigger:** Omar quiere crear un presupuesto basado en uno existente (flujo actual con Excel: copiar archivo y renombrar).

**Pasos:**
1. En el dashboard, Omar hace clic en "Duplicar" en un presupuesto existente.
2. Modal: "Duplicar presupuesto [folio]. Nuevo folio: ____. Nuevo cliente: ____ (opcional)."
3. Se crea una copia completa (secciones, conceptos, materiales, configuración).
4. Omar entra al nuevo presupuesto y ajusta lo necesario.

---

## Flujo 10: Editar Presupuesto Existente (Ajuste de Precios)

**Trigger:** Omar necesita ajustar un presupuesto enviado (nueva revisión).

**Pasos:**
1. Abre el presupuesto desde el dashboard.
2. Puede cambiar cualquier valor: cantidades, materiales, horas, INDUTIFIN%.
3. Todos los cálculos se actualizan en tiempo real.
4. Puede cambiar el folio (ej: de "25570" a "E26007" para una nueva versión).
5. Guarda y exporta.

---

## Tabla de Frecuencia de Uso (para priorizar UI)

| Flujo | Frecuencia | Prioridad Demo |
|-------|-----------|----------------|
| F3: Editar presupuesto (agregar conceptos + materiales) | Diario | **P0** |
| F3c: Gestionar materiales de concepto | Diario | **P0** |
| F4: Vista previa | Diario | **P0** |
| F2: Crear nuevo presupuesto | Semanal | **P0** |
| F5: Exportar PDF | Semanal | **P1** |
| F9: Duplicar presupuesto | Semanal | **P1** |
| F1: Dashboard | Diario (entrada) | **P0** |
| F6: Configurar cuadrillas | Mensual | **P2** |
| F7: Costos indirectos | Por proyecto | **P2** |
| F8: Catálogo materiales | Semanal | **P1** |
