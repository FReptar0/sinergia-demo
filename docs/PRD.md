# PRD — Cotizador Sinergia Ingeniería

## 1. Contexto y Problema

**Empresa:** Sinergia Ingeniería Total (www.sinergiaingenierial.com.mx)
**Usuario principal:** Ing. Omar Domínguez Ibarra (Director / Estimador de costos)
**Ubicación:** La Paz, Baja California Sur, México
**Giro:** Instalaciones eléctricas industriales, sistemas eléctricos, mejoras en subestaciones

### Problema actual

Omar genera presupuestos para obras eléctricas industriales usando un archivo Excel complejo con 6 hojas interconectadas (~170 filas en la hoja principal, ~1,258 filas de catálogo de materiales). El proceso actual implica:

1. **Duplicar** el archivo Excel de un presupuesto anterior y renombrarlo con nuevo número de folio.
2. **Editar manualmente** la hoja MATER para capturar material por material de cada concepto de obra (cables, tubería, conectores, tableros, etc.), asignando cantidades y costos unitarios.
3. **Configurar** en la hoja GENERADOR cada concepto: descripción, unidad, cantidad, grupo de cuadrilla (para mano de obra), horas estimadas, tipo de maquinaria y horas de máquina.
4. **Ajustar** los costos indirectos en la hoja INDIR según las particularidades de cada proyecto (duración, personal de campo, rentas, fletes, seguros).
5. **Verificar** que la hoja PRESUP (la salida al cliente) refleje correctamente todos los cálculos y que los porcentajes de INDUTIFIN por concepto sean adecuados.
6. **Formatear** y exportar a PDF para enviar al cliente.

### Dolor principal

- El Excel es frágil: las referencias entre hojas se rompen fácilmente al copiar/mover filas.
- Agregar o quitar conceptos requiere ajustar manualmente rangos de SUM y referencias cruzadas en múltiples hojas.
- No hay catálogo reutilizable de materiales: se re-capturan los mismos cables, tubería y accesorios proyecto tras proyecto.
- No hay historial ni trazabilidad de versiones de un presupuesto.
- El formateo del PDF de salida es manual y propenso a errores.

## 2. Visión del Producto

Una aplicación web que **reemplace el flujo completo del Excel** con una interfaz intuitiva que permita a Omar crear, editar y generar presupuestos de obra eléctrica industrial en una fracción del tiempo, manteniendo toda la lógica de costeo que ya tiene sistematizada.

## 3. Alcance de la Demo (MVP v0.1)

> **IMPORTANTE:** Esta es una demo para mostrar a Omar la próxima semana. No se debe invertir mucho tiempo porque no sabemos si la aceptará. El objetivo es que vea el potencial y cómo funcionaría la app.

### En alcance para la demo

- [ ] **Dashboard** con lista de presupuestos existentes (mock data basada en los datos reales del Excel).
- [ ] **Crear/Editar presupuesto:** formulario con datos generales (folio, fecha, cliente, descripción de obra).
- [ ] **Gestión de conceptos:** agregar, editar, eliminar y reordenar conceptos de obra. Cada concepto con:
  - Descripción, unidad, cantidad
  - Lista de materiales con cantidades y costos unitarios (editable inline)
  - Asignación de grupo de cuadrilla + horas estimadas
  - Asignación de maquinaria + horas
  - Cálculo automático en tiempo real del costo unitario integrado
  - % de INDUTIFIN por concepto (con valor default configurable)
- [ ] **Agrupación de conceptos** en secciones/categorías (ej: "Distribución Eléctrica Principal", "Instalación Eléctrica 220V", etc.).
- [ ] **Panel de configuración de cuadrillas** (SALAR): definición de grupos de personal con sus salarios y el factor FASAR.
- [ ] **Panel de costos indirectos** simplificado (INDIR): captura de los rubros principales y cálculo automático del % INDUTIFIN.
- [ ] **Vista previa del presupuesto** estilo PDF: cómo se vería el documento final que recibe el cliente (formato similar al PDF de Sinergia actual).
- [ ] **Exportar a PDF** el presupuesto final con el formato de Sinergia.
- [ ] **Catálogo de materiales** reutilizable: los materiales capturados se guardan para uso futuro.
- [ ] **Datos semilla** cargados del proyecto real "Baja Ferries - Taller Pichilingue" para que Omar vea datos que reconozca.

### Fuera de alcance (futuro)

- Autenticación y multi-usuario
- Integración con sistemas contables o ERP
- Generación de addendas o CFDI
- Cotizaciones comparativas automáticas de proveedores
- App móvil
- Multi-empresa / multi-sucursal

## 4. Usuarios y Roles (Demo)

| Rol | Persona | Descripción |
|-----|---------|-------------|
| Estimador | Ing. Omar | Crea y edita presupuestos, captura materiales, configura cuadrillas |

En producción se podrían agregar: Supervisor (solo lectura), Admin (configuración global), Cliente (portal de consulta).

## 5. Métricas de Éxito de la Demo

1. Omar puede ver un presupuesto completo con datos que reconoce.
2. Puede modificar un material o cantidad y ver el precio actualizarse en tiempo real.
3. Puede ver la vista previa del presupuesto tal como le llegaría al cliente.
4. La demo se siente más rápida y menos propensa a errores que su Excel actual.

## 6. Stack Tecnológico Recomendado

> Detalle completo en TECH_SPEC.md

- **Frontend:** React + Tailwind CSS (SPA)
- **Backend:** Node.js (Express o Fastify)
- **Base de datos:** SQLite (para la demo; migrable a PostgreSQL)
- **PDF:** Generación server-side con librería de PDF
- **Hosting demo:** Local o Vercel + Railway

## 7. Arquitectura de Datos (Resumen)

> Detalle completo en DATA_MODELS.md

```
Presupuesto (1) ──> (N) Secciones ──> (N) Conceptos ──> (N) MaterialesConcepto
                                           │
                                           ├── CuadrillaAsignada (Gp + horas)
                                           └── MaquinariaAsignada (tipo + horas)

Configuración Global:
  - Cuadrillas (SALAR) ──> (N) PersonalCuadrilla
  - TiposMaquinaria
  - CostosIndirectos (INDIR)
  - CatálogoMateriales (reutilizable)
```

## 8. Flujo Principal (Demo)

1. Omar abre la app → ve dashboard con presupuestos.
2. Clic en "Nuevo Presupuesto" → ingresa datos generales.
3. Agrega una sección (ej: "Distribución Eléctrica Principal").
4. Dentro de la sección, agrega un concepto → llena descripción, unidad, cantidad.
5. En el concepto, agrega materiales desde el catálogo o nuevos → la app calcula costo de materiales automáticamente.
6. Selecciona grupo de cuadrilla (GP1-GP6) y horas estimadas → la app calcula costo de mano de obra.
7. (Opcional) Selecciona maquinaria y horas → la app calcula costo de maquinaria.
8. La app muestra en tiempo real: Costo Unitario Integrado, Precio con INDUTIFIN, Precio Total.
9. Repite para todos los conceptos.
10. Clic en "Vista Previa" → ve el presupuesto formateado como lo recibiría el cliente.
11. Clic en "Exportar PDF" → descarga el documento.

## 9. Entregables del Proyecto Demo

| # | Entregable | Prioridad |
|---|-----------|-----------|
| 1 | App funcional con datos semilla del proyecto Baja Ferries | P0 |
| 2 | CRUD de presupuestos con cálculos en tiempo real | P0 |
| 3 | Vista previa tipo PDF | P0 |
| 4 | Exportación a PDF real | P1 |
| 5 | Catálogo de materiales reutilizable | P1 |
| 6 | Panel de configuración de cuadrillas | P2 |
| 7 | Panel de costos indirectos | P2 |

## 10. Referencia Visual

El presupuesto de salida debe verse similar al PDF existente de Sinergia (ver archivo `26007E_-_BAJA_FERRIES_INSTALACION_ELECTRICA_TALLER_PICHILINGUE.pdf`), con:
- Logo de Sinergia en esquina superior izquierda
- Número de presupuesto y fecha
- Datos del cliente
- Descripción de la obra
- Tabla de conceptos agrupados por sección con subtotales
- Subtotal, IVA (16%), Total
- Cantidad con letra
- Condiciones comerciales (tiempos de entrega, vigencia, garantía, condiciones de pago)
- Firma del Ing. Omar Domínguez Ibarra
