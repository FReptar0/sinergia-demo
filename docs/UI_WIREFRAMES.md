# UI_WIREFRAMES — Descripción de Pantallas del Cotizador Sinergia

## Principios de Diseño

- **Familiaridad:** La UI debe sentirse como una versión mejorada del Excel, no como algo alienígena. Omar trabaja con tablas, números y celdas — la app debe respetar eso.
- **Densidad de información:** Omar necesita ver muchos datos a la vez (como en Excel). No sacrificar densidad por "aire" decorativo.
- **Feedback instantáneo:** Todo cálculo se actualiza en tiempo real al editar cualquier campo.
- **Colores corporativos de Sinergia:** Negro, naranja (#F7941D), blanco. Acentos naranjas. Fondo claro.
- **Tipografía:** Sans-serif, limpia. Números con font monospace para alineación.

---

## Pantalla 1: Dashboard (Lista de Presupuestos)

```
┌──────────────────────────────────────────────────────────────┐
│  [LOGO] Cotizador Sinergia          [⚙ Config] [👤 Omar]   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  Presupuestos                          [+ Nuevo Presupuesto] │
│                                                              │
│  🔍 Buscar por folio o cliente...   [Estado: Todos ▾]       │
│                                                              │
│  ┌────────┬──────────────┬──────────────────┬──────────┬────┐│
│  │ Folio  │ Cliente      │ Obra             │  Total   │ ⋮  ││
│  ├────────┼──────────────┼──────────────────┼──────────┼────┤│
│  │ 25570  │ BAJA FERRIES │ SISTEMA ELEC...  │$689,220  │ ⋮  ││
│  │        │              │ 24/12/2025       │ Enviado  │    ││
│  ├────────┼──────────────┼──────────────────┼──────────┼────┤│
│  │ E26007 │ BAJA FERRIES │ SISTEMA ELEC...  │$585,525  │ ⋮  ││
│  │        │              │ 08/01/2026       │ Enviado  │    ││
│  └────────┴──────────────┴──────────────────┴──────────┴────┘│
│                                                              │
│  El menú ⋮ incluye: Editar, Duplicar, Vista Previa,         │
│  Exportar PDF, Eliminar                                      │
└──────────────────────────────────────────────────────────────┘
```

**Notas:**
- Tabla compacta, filas con 2 líneas (primera: datos principales, segunda: fecha y estado).
- Estado con badge de color: Borrador (gris), Enviado (azul), Aprobado (verde), Rechazado (rojo).
- Clic en la fila abre el editor del presupuesto.
- El botón "Nuevo Presupuesto" es prominente, color naranja Sinergia.

---

## Pantalla 2: Editor de Presupuesto (Pantalla Principal)

Esta es la pantalla donde Omar pasa el 90% de su tiempo.

```
┌──────────────────────────────────────────────────────────────────┐
│  ← Presupuestos   │ 25570 - BAJA FERRIES        [Vista Previa]  │
│                    │ SISTEMA ELECTRICO IND...     [Exportar PDF]  │
│                    │                              [Guardar ✓]     │
├──────────────────────────────────────────────────────────────────┤
│                                                                   │
│  ┌─ Datos Generales ──────────────────────────────────────────┐  │
│  │ Folio: [25570    ] Fecha: [24/12/2025]  INDUTIFIN%: [40  ]│  │
│  │ Cliente: [BAJA FERRIES              ]                      │  │
│  │ Obra: [SISTEMA ELECTRICO INDUSTRIAL PARA TALLER MET...]   │  │
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ┌─ Resumen ──────────────────────────────────────────────────┐  │
│  │  Subtotal: $594,155.67  │  IVA: $95,064.91  │  TOTAL: $689,220.57│
│  └────────────────────────────────────────────────────────────┘  │
│                                                                   │
│  ▼ DISTRIBUCION ELECTRICA PRINCIPAL          Subtotal: $142,043.79│
│  ┌────┬────────────────────────┬────┬────┬──────────┬──────────┐ │
│  │ Cs │ Descripción            │Und │Cant│ P.V.Unit │ P.V.Total│ │
│  ├────┼────────────────────────┼────┼────┼──────────┼──────────┤ │
│  │  1 │ MONTAJE E INSTALACION  │SERV│  1 │ $9,729.03│ $9,729.03│ │
│  │    │ DE TRANSFORMADOR SECO  │    │    │          │          │ │
│  │    │ 380V...          [▸]   │    │    │          │          │ │
│  ├────┼────────────────────────┼────┼────┼──────────┼──────────┤ │
│  │  2 │ SUMINISTROS Y CONST... │PZA │  1 │$36,838.25│$36,838.25│ │
│  │    │                  [▸]   │    │    │          │          │ │
│  ├────┼────────────────────────┼────┼────┼──────────┼──────────┤ │
│  │ ...│                        │    │    │          │          │ │
│  └────┴────────────────────────┴────┴────┴──────────┴──────────┘ │
│                                           [+ Agregar Concepto]   │
│                                                                   │
│  ▶ INSTALACION ELECTRICA 220 V           Subtotal: $193,010.36   │
│  ▶ INSTALACION ELECTRICA 440 V           Subtotal: $72,590.80    │
│  ▶ MEJORA EN SUBESTACION                 Subtotal: $186,510.72   │
│                                                                   │
│                                           [+ Agregar Sección]    │
└──────────────────────────────────────────────────────────────────┘
```

**Notas:**
- Cada sección es un acordeón colapsable (▼ expandida / ▶ colapsada).
- El [▸] en cada concepto lo expande para ver/editar sus detalles.
- Los totales del header se actualizan en tiempo real.
- La tabla de conceptos es compacta: muestra solo los campos esenciales.

---

## Pantalla 2b: Concepto Expandido (Detalle + Materiales)

Cuando Omar hace clic en [▸] de un concepto, se expande inline:

```
│  ├────┼────────────────────────────────────────────────────────┤ │
│  │  1 │ MONTAJE E INSTALACION DE TRANSFORMADOR SECO 380V...   │ │
│  │    │                                                  [▾]  │ │
│  │    │ ┌─ Configuración ──────────────────────────────────┐  │ │
│  │    │ │ Und: [SERV ▾]  Cant: [1   ]  INDUTIFIN%: [40  ] │  │ │
│  │    │ │ Cuadrilla: [GP2 - 1Ing+1Téc+2Ayud ▾] Hrs: [12 ] │  │ │
│  │    │ │ Maquinaria: [Ninguna ▾]              Hrs: [   ] │  │ │
│  │    │ └──────────────────────────────────────────────────┘  │ │
│  │    │                                                       │ │
│  │    │ ┌─ Materiales ─────────────────────────────────────┐  │ │
│  │    │ │ 🔍 Buscar en catálogo...          [+ Material]   │  │ │
│  │    │ │                                                   │  │ │
│  │    │ │ Descripción              │  Cant  │  C.U.  │Total│  │ │
│  │    │ │ TQUETES TIPO Z 3/8       │   4.00 │ $20.00 │ $80│  │ │
│  │    │ │ TORNILLO 3/8             │   4.00 │  $5.00 │ $20│  │ │
│  │    │ │ VARILLA COPERWELD 5/8    │   1.00 │$320.00 │$320│  │ │
│  │    │ │ SOLDADURA CADWELD        │   1.00 │ $80.00 │ $80│  │ │
│  │    │ │ ZAPATAS COMPRESION 6 AWG │   4.00 │ $80.00 │$320│  │ │
│  │    │ │ TORNILLOS 3/8"*1.5"...   │   4.00 │ $20.00 │ $80│  │ │
│  │    │ │ ────────────────────────────────────────────────  │  │ │
│  │    │ │ INSUMOS                  │   2.00 │$100.00 │$200│  │ │
│  │    │ │                                                   │  │ │
│  │    │ │                        Total Materiales: $1,100.00│  │ │
│  │    │ └───────────────────────────────────────────────────┘  │ │
│  │    │                                                       │ │
│  │    │ ┌─ Resumen de Costos ──────────────────────────────┐  │ │
│  │    │ │ Materiales:    $1,100.00                         │  │ │
│  │    │ │ Mano de obra:  $5,849.31  (12hrs × $487.44/hr)  │  │ │
│  │    │ │ Maquinaria:    $0.00                             │  │ │
│  │    │ │ ──────────────────────────────                   │  │ │
│  │    │ │ CUI:           $6,949.31                         │  │ │
│  │    │ │ INDUTIFIN 40%: +$2,779.72                        │  │ │
│  │    │ │ ══════════════════════════                        │  │ │
│  │    │ │ P.V. Unitario: $9,729.03                         │  │ │
│  │    │ │ P.V. Total:    $9,729.03  (×1)                   │  │ │
│  │    │ └──────────────────────────────────────────────────┘  │ │
│  ├────┼────────────────────────────────────────────────────────┤ │
```

**Notas:**
- El panel de costos muestra el desglose completo con la fórmula visible.
- La tabla de materiales es editable inline: clic en cualquier celda para editar.
- La línea de INSUMOS siempre está al final, separada visualmente.
- Al escribir en "Buscar en catálogo", aparece un dropdown con materiales del catálogo filtrados.
- Cada fila de material tiene un botón X (eliminar) que aparece al hover.

---

## Pantalla 3: Vista Previa del Presupuesto

Modal o pantalla completa que replica exactamente el formato del PDF:

```
┌──────────────────────────────────────────────────────────────┐
│                                              [✕ Cerrar]      │
│  ┌────────────────────────────────────────────────────────┐  │
│  │                                                        │  │
│  │  [LOGO SINERGIA]                                       │  │
│  │  www.sinergiaingenieria.com.mx                         │  │
│  │  f sinergia ingenieria   PRESUPUESTo No:- 25570       │  │
│  │                          FECHA: 24/12/2025             │  │
│  │  CLIENTE:                                              │  │
│  │  BAJA FERRIES                                          │  │
│  │                                                        │  │
│  │  NOS PERMITIMOS PRESENTARLE EL PRESUPUESTO PARA...    │  │
│  │                                                        │  │
│  │  DESCRIPCION:                                          │  │
│  │  SISTEMA ELECTRICO INDUSTRIAL PARA TALLER METAL        │  │
│  │  MECANICA EN PICHILINGUE, LA PAZ B.C.S.               │  │
│  │                                                        │  │
│  │  ┌───┬──────────────────┬────┬────┬─────────┬────────┐│  │
│  │  │Cs │DESCRIPCION       │Und.│Cant│P.Unit   │P.TOTAL ││  │
│  │  ├───┼──────────────────┼────┼────┼─────────┼────────┤│  │
│  │  │   │DISTRIBUCION ELEC.│    │    │         │$142,043││  │
│  │  │ 1 │MONTAJE E INST... │SERV│1.00│ $9,729  │ $9,729 ││  │
│  │  │ 2 │SUMINISTROS Y...  │PZA │1.00│$36,838  │$36,838 ││  │
│  │  │...│                  │    │    │         │        ││  │
│  │  │   │INSTALACION 220V  │    │    │         │$193,010││  │
│  │  │...│                  │    │    │         │        ││  │
│  │  └───┴──────────────────┴────┴────┴─────────┴────────┘│  │
│  │                                                        │  │
│  │                                  SUBTOTAL: $594,155.67 │  │
│  │  CANTIDAD CON LETRA: SON...        I.V.A:  $95,064.91 │  │
│  │                                    TOTAL: $689,220.57  │  │
│  │                                                        │  │
│  │  TIEMPOS DE ENTREGA:                                   │  │
│  │    --DURACION DE LOS TRABAJOS: 6-8 SEMANAS            │  │
│  │  VIGENCIA:                                             │  │
│  │    -- 30 DIAS NATURALES                                │  │
│  │  GARANTIA:                                             │  │
│  │    -- 2 AÑOS                                           │  │
│  │                                                        │  │
│  │  CONDICIONES: 63% ANTICIPO X MATERIALES Y EQUIPOS...  │  │
│  │                                                        │  │
│  │  ATENTAMENTE                                           │  │
│  │  ING. OMAR DOMINGUEZ IBARRA                           │  │
│  └────────────────────────────────────────────────────────┘  │
│                                                              │
│                                          [Exportar PDF ↓]    │
└──────────────────────────────────────────────────────────────┘
```

---

## Pantalla 4: Configuración de Cuadrillas

```
┌──────────────────────────────────────────────────────────────┐
│  ← Configuración  │ Cuadrillas de Trabajo                   │
├──────────────────────────────────────────────────────────────┤
│                                                              │
│  FASAR (Factor de Salario Real): 1.4682                     │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ IMSS: [27.49%] INFONAVIT: [5%] SAR: [2%]            │   │
│  │ Aguinaldo: [30 días] Vacaciones: [15 días]           │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ▼ GP1 — ING.SUPERV                     Costo/Hr: $138.95  │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Horas jornada: [8]                                    │   │
│  │ Rol              │ Salario Cat. │ Días │ Cant │       │   │
│  │ INGENIERO SUP.   │    $5,300    │   7  │   1  │       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ▼ GP2 — 1ING.SUP+1TEC+2AYUD            Costo/Hr: $487.44 │
│  ┌──────────────────────────────────────────────────────┐   │
│  │ Horas jornada: [10]                                   │   │
│  │ Rol              │ Salario Cat. │ Días │ Cant │       │   │
│  │ INGENIERO SUP.   │    $5,300    │   5  │   1  │       │   │
│  │ TECNICO          │    $5,300    │   5  │   1  │       │   │
│  │ AYUDANTE         │    $3,000    │   5  │   2  │       │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                              │
│  ▶ GP3 — 1ING.SUP+1TEC+1AYUDANTE        Costo/Hr: $399.35 │
│  ▶ GP4 — 1ING.SUP+2AYUDANTE             Costo/Hr: $296.26 │
│  ▶ GP5 — 1ING+1AYU                      Costo/Hr: $217.61 │
│  ▶ GP6 — 1ING.SUP+1TEC                  Costo/Hr: $277.91 │
│                                                              │
│                                          [+ Nueva Cuadrilla] │
└──────────────────────────────────────────────────────────────┘
```

---

## Pantalla 5: Crear/Editar Presupuesto (Modal de Datos Generales)

```
┌──────────────────────────────────────────────────┐
│  Nuevo Presupuesto                        [✕]    │
├──────────────────────────────────────────────────┤
│                                                   │
│  Folio *          [25571              ]           │
│  Fecha *          [11/03/2026         ]           │
│  Cliente *        [                   ]           │
│                   (autocompletado clientes prev.) │
│  Descripción *                                    │
│  [                                             ]  │
│  [                                             ]  │
│                                                   │
│  ─── Condiciones Comerciales ───────────────── ▾  │
│  Tiempo entrega   [                   ]           │
│  Vigencia         [30    ] días                   │
│  Garantía         [2     ] años                   │
│  Condiciones pago                                 │
│  [63% ANTICIPO X MATERIALES Y EQUIPOS AL...   ]  │
│                                                   │
│  INDUTIFIN % default  [40    ]                    │
│                                                   │
│              [Cancelar]  [Crear Presupuesto]      │
└──────────────────────────────────────────────────┘
```

---

## Componentes Reutilizables

### CurrencyDisplay
Formatea números como moneda mexicana: `$ 36,838.25`. Usar color rojo para negativos.

### InlineEdit
Celda que al hacer clic se convierte en input. Enter o blur para confirmar, Escape para cancelar. Borde sutil azul al estar en modo edición.

### CostSummary
Panel compacto que muestra el desglose de costos de un concepto. Siempre visible cuando el concepto está expandido. Fondo ligeramente gris para diferenciar.

### SectionAccordion
Sección colapsable con nombre editable, subtotal a la derecha, y botón de agregar concepto al final.

---

## Responsive

Para la demo, optimizar para pantalla de escritorio (1280px+). Omar usa laptop/desktop. No es necesario diseño móvil para la demo.

---

## Interacciones Clave

| Acción | Comportamiento |
|--------|---------------|
| Editar celda de material | Click → input inline → Enter guarda → recalcula totales |
| Cambiar cuadrilla de concepto | Dropdown → selecciona GP → costo/hr se actualiza → CUI recalcula |
| Cambiar INDUTIFIN de concepto | Input numérico → P.V. se recalcula → subtotal sección se recalcula → total se recalcula |
| Agregar material desde catálogo | Buscar → seleccionar → se agrega fila pre-llenada → editar cantidad |
| Expandir/colapsar sección | Click en header → toggle de contenido → animación suave |
| Drag & drop concepto | Arrastrar entre posiciones dentro de la sección → números se renumeran |
