# BUSINESS_RULES — Reglas de Negocio y Fórmulas del Cotizador Sinergia

## Visión General del Pipeline de Costeo

El sistema calcula el precio de venta de cada concepto de obra siguiendo esta cadena:

```
MATERIALES + MANO DE OBRA + MAQUINARIA = COSTO DIRECTO INTEGRADO
COSTO DIRECTO INTEGRADO × (1 + INDUTIFIN%) = PRECIO DE VENTA
```

El presupuesto final suma todos los precios de venta, agrupa por secciones, y añade IVA.

---

## 1. Cálculo del Factor de Salario Real (FASAR)

> Origen: Hoja SALAR, celdas B48-D58

El FASAR convierte el salario nominal (lo que se le paga al trabajador) en el costo real para la empresa incluyendo todas las cargas sociales y prestaciones de ley mexicana.

### Componentes

| Concepto | % |
|----------|--:|
| Cuota patronal IMSS | 27.49% |
| INFONAVIT | 5.00% |
| SAR (Sistema de Ahorro para el Retiro) | 2.00% |
| Aguinaldo (30 días / 365) | 8.22% |
| Vacaciones (15 días / 365) | 4.11% |
| Otras | 0.00% |
| **Total cargas** | **46.82%** |

### Fórmula

```
FASAR = 1 + (IMSS + INFONAVIT + SAR + Aguinaldo% + Vacaciones% + Otras%) / 100
FASAR = 1 + 46.82/100
FASAR = 1.4682
```

### Reglas

- El FASAR es un valor **global** que afecta a TODAS las cuadrillas.
- Se actualiza cuando cambian las tasas del IMSS, INFONAVIT o SAR (generalmente cada año fiscal).
- Los días de aguinaldo (30) y vacaciones (15) pueden variar según política de la empresa o antigüedad.
- **Validación:** FASAR debe estar entre 1.30 y 1.80 (rango razonable para México).

---

## 2. Cálculo de Costo de Cuadrilla por Hora

> Origen: Hoja SALAR, bloques GP1-GP6

Cada grupo de cuadrilla (GP) tiene una composición fija de personal. El costo por hora se calcula así:

### Fórmula por miembro

```
salario_diario = salario_catorcenal / dias_periodo
salario_diario_integrado = salario_diario × FASAR
costo_diario_miembro = salario_diario_integrado × cantidad_de_personas_en_rol
```

### Fórmula del grupo

```
total_diario_grupo = SUM(costo_diario_miembro) para todos los miembros
costo_hora_grupo = total_diario_grupo / horas_jornada_efectiva
```

### Detalle importante: `dias_periodo` (pay_period_days)

El Excel usa dos divisores diferentes según el grupo:

| Grupo | Divisor | Significado |
|-------|---------|-------------|
| GP1 | 7 | Salario distribuido en 7 días (incluye fines de semana) |
| GP2, GP3 | 5 | Salario distribuido en 5 días hábiles |
| GP4, GP5, GP6 | 7 | Salario distribuido en 7 días |

### Detalle importante: `horas_jornada`

| Grupo | Horas/día | Significado |
|-------|-----------|-------------|
| GP1 | 8 | Jornada estándar |
| GP2, GP3 | 10 | Jornada extendida |
| GP4, GP5, GP6 | 8 | Jornada estándar |

### Ejemplo completo: GP2

```
Miembros:
  Ing. Supervisor: $5,300 catorcenal / 5 días = $1,060/día × 1.4682 = $1,556.29/día × 1 persona = $1,556.29
  Técnico:         $5,300 / 5 = $1,060/día × 1.4682 = $1,556.29/día × 1 persona = $1,556.29
  Ayudante:        $3,000 / 5 = $600/día × 1.4682 = $880.92/día × 2 personas = $1,761.84

Total diario: $1,556.29 + $1,556.29 + $1,761.84 = $4,874.42
Costo por hora: $4,874.42 / 10 horas = $487.44/hora
```

### Reglas

- Los salarios catorcenales son capturables/editables por el usuario.
- El FASAR se aplica uniformemente a todos los miembros.
- Las cuadrillas son **configuraciones reutilizables** entre presupuestos.
- Si se necesita un grupo diferente para un proyecto, se puede crear un GP nuevo.
- **Validación:** salario_catorcenal > 0, cantidad >= 1, horas_jornada entre 6 y 12.

---

## 3. Cálculo de Costo de Materiales por Concepto

> Origen: Hoja MATER, cada bloque de materiales

### Fórmula

```
costo_material_concepto = SUM(cantidad_material_i × costo_unitario_i) para todos los materiales del concepto
```

### Reglas

- Cada concepto de obra tiene su propio listado de materiales (BOM - Bill of Materials).
- Las cantidades pueden ser resultado de cálculos. Ejemplos comunes:
  - Cable: `metros_tramo × num_conductores × factor_desperdicio` (ej: 25 × 3 × 1.1 = 82.5 metros)
  - La app debería permitir capturar fórmulas simples o al menos un campo de "cantidad base" × "factor".
- La última línea del bloque suele ser **"INSUMOS"** (consumibles menores como cinta, cinchos, etc.). Su costo puede calcularse como un porcentaje del total de materiales principales, o capturarse directamente.
- Los costos unitarios están en **MXN**. Si un material está cotizado en USD, se multiplica por el tipo de cambio global (`exchange_rate_usd`).
- **Parámetro global INSUMOS (20%):** En MATER!H2 hay un factor de 0.20. Aunque en los datos del Excel actual los insumos se capturan manualmente, la app podría ofrecer un cálculo automático: `insumos = total_materiales_principales × factor_insumos`.
- **Validación:** cantidad >= 0, costo_unitario >= 0, no pueden haber ambos en 0 simultáneamente para una línea activa.

---

## 4. Cálculo de Costo de Maquinaria por Concepto

> Origen: Hoja GENERADOR, columnas L-P

### Fórmula

```
costo_maquinaria_por_unidad = horas_maquinaria × tarifa_hora_maquina
costo_maquinaria_total = costo_maquinaria_por_unidad × cantidad_concepto
```

### Selección de tarifa (lookup)

El Excel usa IFs anidados idénticos a los de mano de obra:

```
tarifa_hora = LOOKUP(tipo_maquinaria):
  Mq1 → $800/hr (RETRO)
  Mq2 → $800/hr (GRUA)
  Mq3 → $1,600/hr (RETRO+GRUA)
  Mq4 → $1,500/hr (PLATAFORMA ARTICULADA)
  Mq5 → (no definido)
  Mq6 → (no definido)
```

### Reglas

- La maquinaria es **opcional** por concepto. La mayoría de conceptos eléctricos NO usa maquinaria.
- Cuando no se asigna maquinaria: `costo_maquinaria = 0`.
- Las horas de maquinaria pueden ser fraccionarias (ej: 0.5 horas para uso de grúa al instalar luminarias).
- Las tarifas de maquinaria son **configurables** y generalmente representan el costo de renta por hora.

---

## 5. Cálculo del Costo Unitario Integrado (CUI)

> Origen: Hoja GENERADOR, columna Q

### Fórmula

```
CUI = (costo_materiales_total + costo_mano_obra_total + costo_maquinaria_total) / cantidad

Desglosando:
CUI = (material_cost_per_unit × qty + labor_hours × hourly_rate × qty + mach_hours × mach_rate × qty) / qty
CUI = material_cost_per_unit + (labor_hours × hourly_rate) + (mach_hours × mach_rate)
```

### Protección contra división por cero

```
SI cantidad = 0 ENTONCES CUI = 0
```

El Excel usa: `=IF(D19=0, 0, (F19+K19+P19)/D19)`

### Ejemplo (Concepto 5 - Transformador 30 kVA):

```
Materiales:   $21,670.00 (1 unidad)
Mano de obra: 12 hrs × $487.44/hr = $5,849.31
Maquinaria:   0
─────────────────────────────────
CUI = ($21,670 + $5,849.31 + $0) / 1 = $27,519.31
```

---

## 6. Porcentaje INDUTIFIN por Concepto

> Origen: Hoja GENERADOR, columna S

### Definición

INDUTIFIN = **IND**irectos + **UTI**lidad + **FIN**anciamiento

Es el porcentaje que se agrega al costo directo para obtener el precio de venta al cliente. Incluye:
- Costos indirectos de la empresa (oficinas, personal administrativo, etc.)
- Utilidad (margen de ganancia)
- Costo de financiamiento

### Comportamiento en el Excel

- **Valor default:** `$Q$8 = 40` (40%). La mayoría de conceptos usan este valor.
- **Override por concepto:** Algunos conceptos tienen un valor fijo diferente. Ejemplos del proyecto real:
  - Concepto 22 (Construcción de nicho/murete): `S43 = 30` (30%)
  - Concepto 23 (Tablero distribución general I-Line): `S44 = 25` (25%)
- **Lógica en Excel:** `=IF(R_n=0, 0, $Q$8)` — Si el costo total integrado es 0, no se aplica INDUTIFIN. Si no, se usa el default.
- Los overrides son valores **manuales** que Omar pone cuando quiere ajustar el margen de un concepto específico.

### Reglas de negocio

1. El INDUTIFIN default es configurable a nivel de presupuesto (típicamente 40%).
2. Cada concepto puede tener un override que prevalece sobre el default.
3. Conceptos con alto costo de materiales (ej: tablero I-Line a $105K) suelen tener INDUTIFIN más bajo (25%) porque el margen absoluto ya es significativo.
4. Conceptos con mucha mano de obra relativa suelen mantener el 40%.
5. Conceptos con costo total = 0 (filas vacías/deshabilitadas) tienen INDUTIFIN = 0.
6. **Validación:** INDUTIFIN entre 0 y 100 (porcentaje).

### Relación con hoja INDIR

La hoja INDIR calcula un INDUTIFIN "real" detallado (~1.80% en este proyecto). Sin embargo, Omar usa un INDUTIFIN comercial mucho mayor (25-40%) en la práctica. La hoja INDIR:
- Sirve como **respaldo documental** para licitaciones públicas.
- Permite justificar ante auditorías los márgenes aplicados.
- NO alimenta directamente el cálculo de precios en PRESUP.

---

## 7. Cálculo del Precio de Venta por Concepto

> Origen: Hoja PRESUP, columna E

### Fórmula

```
precio_venta_unitario = CUI × (1 + INDUTIFIN% / 100)
precio_venta_total = precio_venta_unitario × cantidad
```

### Ejemplo (Concepto 5 - Transformador 30 kVA):

```
CUI = $27,519.31
INDUTIFIN = 40%
Precio venta unitario = $27,519.31 × (1 + 40/100) = $27,519.31 × 1.40 = $38,527.03
Precio venta total = $38,527.03 × 1 = $38,527.03

(En el PDF de Sinergia aparece como $37,839.05 — la diferencia se debe a que
el PDF E26007 es una revisión diferente con costos ligeramente distintos al Excel 25570)
```

---

## 8. Cálculo de Subtotales por Sección

> Origen: Hoja PRESUP, filas de sección con SUM

### Fórmula

```
subtotal_seccion = SUM(precio_venta_total) de todos los conceptos de la sección
```

### Datos del proyecto ejemplo:

| Sección | Subtotal |
|---------|----------|
| Distribución Eléctrica Principal | $142,043.79 |
| Instalación Eléctrica 220V | $193,010.36 |
| Instalación Eléctrica 440V | $72,590.80 |
| Mejora en Subestación | $186,510.72 |

---

## 9. Cálculo del Total del Presupuesto

> Origen: Hoja PRESUP, filas 57-60

### Fórmula

```
SUBTOTAL = SUM(subtotal_seccion) de todas las secciones
IVA = SUBTOTAL × 0.16
TOTAL = SUBTOTAL + IVA
```

### Ejemplo:

```
SUBTOTAL = $142,043.79 + $193,010.36 + $72,590.80 + $186,510.72 = $594,155.67
IVA (16%) = $594,155.67 × 0.16 = $95,064.91
TOTAL = $594,155.67 + $95,064.91 = $689,220.57
```

### Cantidad con letra

El total se debe expresar también en letra. Ejemplo:
`"SON SEISCIENTOS OCHENTA Y NUEVE MIL DOSCIENTOS VEINTE PESOS 57/100 M.N."`

Incluir librería para convertir números a letras en español mexicano (moneda: pesos M.N.).

---

## 10. Costos Indirectos Detallados (para Licitaciones)

> Origen: Hoja INDIR completa

### Estructura de cálculo

```
A) ADMINISTRACIÓN CENTRAL:
   a.1) Personal central:
        Para cada puesto: importe = sueldo_mensual × (% dedicación a esta obra / 100)
        subtotal_personal = SUM(importes)
        + cuotas obrero-patronales = subtotal × (FASAR_components% / 100)
        + viáticos
        = total_personal_central
        total_meses = total_personal_central × duracion_admin_meses
        % del CD = total_meses / costo_directo_total

   a.2) Depreciaciones y rentas:
        Misma lógica: costo_mensual × % dedicación → × duracion_admin_meses → % del CD

   a.3) Servicios externos: ídem
   a.4) Gastos de oficina: ídem

B) ADMINISTRACIÓN DE CAMPO:
   b.1) Personal de campo:
        Para cada puesto: importe = sueldo_mensual × meses_en_obra
        subtotal + cuotas + viáticos
        % del CD = total / costo_directo

   b.2) Depreciaciones campo: costo_mensual × duracion_obra_meses
   b.3) Servicios profesionales: monto fijo
   b.4) Fletes y acarreos: monto fijo por concepto
   b.5) Gastos oficina campo: costo_mensual × duracion_obra_meses
   b.6) Trabajos previos: monto fijo

C) SEGUROS Y FIANZAS:
   Montos fijos por tipo de fianza/seguro

RESUMEN:
   indirect_total_pct = A_pct + B_pct + C_pct
   financing_pct = (valor capturado, ej: 2%)
   profit_pct = (valor capturado, ej: 9.36%)
   INDUTIFIN = indirect_total_pct + financing_pct + profit_pct
```

### Reglas

- Este cálculo detallado es **informativo/documental**. No se usa directamente para calcular precios de venta.
- El `costo_directo_total` se obtiene de la suma de todos los costos integrados del GENERADOR (`=SUM(R19:R145)`).
- Los porcentajes de dedicación (% con cargo a esta obra) son estimados por Omar según la complejidad del proyecto.
- Para la demo, este panel puede ser simplificado mostrando solo los rubros principales y el resultado.

---

## 11. Reglas de Redondeo y Formato

### Moneda

- Todos los montos en MXN (Pesos Mexicanos).
- Formato: `$ #,###.##` (dos decimales).
- En el PDF de salida, los precios unitarios y totales se muestran con 2 decimales.

### Cantidades

- Las cantidades de concepto pueden ser enteras o decimales (ej: 1.00, 4.00, 0.50).
- Las cantidades de materiales pueden tener más decimales (ej: 82.5 metros de cable).

### Totales

- Los subtotales de sección son suma exacta (sin redondeo intermedio).
- El IVA se calcula sobre el subtotal exacto.
- El total final se redondea a 2 decimales para la presentación.
- La cantidad con letra usa centavos como fracción de 100 (ej: "57/100 M.N.").

---

## 12. Reglas de Validación

### Presupuesto

| Campo | Regla |
|-------|-------|
| folio | Requerido, único, formato alfanumérico |
| date | Requerido, no puede ser futuro lejano (>1 año) |
| client_name | Requerido, mínimo 2 caracteres |
| project_description | Requerido, mínimo 10 caracteres |
| validity_days | >= 1, default 30 |
| warranty_years | >= 0, default 2 |

### Concepto

| Campo | Regla |
|-------|-------|
| description | Requerido, mínimo 10 caracteres |
| unit | Requerido, de lista: PZA, SERV, LOTE, M, ML, M2, M3, KG, GLOBAL |
| quantity | Requerido, > 0 |
| crew_group | Opcional (puede ser concepto solo de suministro) |
| labor_hours_per_unit | >= 0, requerido si crew_group está asignado |
| machinery_type | Opcional |
| machinery_hours_per_unit | >= 0, requerido si machinery_type está asignado |
| indutifin_override | NULL (usa default) o entre 0 y 100 |

### Material

| Campo | Regla |
|-------|-------|
| description | Requerido |
| quantity | >= 0 |
| unit_cost | >= 0 |
| Al menos un material debe tener quantity > 0 y unit_cost > 0 por concepto |

### Cuadrilla

| Campo | Regla |
|-------|-------|
| Al menos 1 miembro por grupo |
| salario_catorcenal | > 0 |
| cantidad | >= 1 |
| horas_jornada | entre 6 y 12 |

---

## 13. Fórmulas Resumidas (Cheat Sheet para Implementación)

```javascript
// 1. FASAR
const fasar = 1 + (imss + infonavit + sar + aguinaldo_pct + vacaciones_pct + otras) / 100;

// 2. Costo hora cuadrilla
const costoDiarioMiembro = (salarioCatorcenal / diasPeriodo) * fasar * cantidadPersonas;
const totalDiarioGrupo = miembros.reduce((sum, m) => sum + costoDiarioMiembro(m), 0);
const costoHoraGrupo = totalDiarioGrupo / horasJornada;

// 3. Costo materiales concepto
const costoMateriales = materiales.reduce((sum, m) => sum + m.cantidad * m.costoUnitario, 0);

// 4. Costo unitario integrado (CUI)
const costoManoObra = horasLaborPorUnidad * costoHoraCuadrilla;
const costoMaquinaria = horasMaquinariaPorUnidad * tarifaHoraMaquinaria;
const cui = costoMateriales + costoManoObra + costoMaquinaria; // POR UNIDAD

// 5. Costo total integrado
const costoTotalIntegrado = cui * cantidad;

// 6. Precio de venta
const indutifin = indutifin_override ?? default_indutifin_pct;
const precioVentaUnitario = cui * (1 + indutifin / 100);
const precioVentaTotal = precioVentaUnitario * cantidad;

// 7. Subtotal sección
const subtotalSeccion = conceptos.reduce((sum, c) => sum + c.precioVentaTotal, 0);

// 8. Total presupuesto
const subtotal = secciones.reduce((sum, s) => sum + s.subtotalSeccion, 0);
const iva = subtotal * ivaRate; // 0.16
const total = subtotal + iva;
```

---

## 14. Casos Borde

1. **Concepto sin materiales:** Válido (ej: un servicio puro de mano de obra). CUI = solo mano de obra + maquinaria.
2. **Concepto sin mano de obra:** Válido (ej: solo suministro de equipo). CUI = solo materiales.
3. **Concepto deshabilitado:** Cantidad = 0 → CUI = 0, no aparece en el presupuesto de salida, INDUTIFIN = 0.
4. **Sección vacía:** No debe mostrarse en la salida. Si todos los conceptos de una sección tienen cantidad = 0, la sección se oculta.
5. **INDUTIFIN = 0:** El precio de venta = costo directo (sin margen). Usar con precaución.
6. **Materiales en USD:** `costo_unitario_mxn = costo_usd × exchange_rate_usd`. La app debería tener un flag o columna para indicar moneda original.
7. **Fila de encabezado de sección en GENERADOR:** Las filas 18, 27, 38, 42 son encabezados sin datos numéricos. En la app se modelan como BudgetSection, no como BudgetItem.
