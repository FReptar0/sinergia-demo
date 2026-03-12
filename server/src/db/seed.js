import { readFileSync } from 'fs';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { getDb, generateId } from './connection.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

function seed() {
  const db = getDb();
  const seedData = JSON.parse(
    readFileSync(join(__dirname, '..', '..', 'data', 'seed_data.json'), 'utf-8')
  );

  // Check if already seeded
  const existing = db.prepare('SELECT COUNT(*) as count FROM budgets').get();
  if (existing.count > 0) {
    console.log('Database already seeded. Skipping.');
    return;
  }

  const transaction = db.transaction(() => {
    // 1. Global config
    const insertConfig = db.prepare(
      'INSERT INTO global_config (key, value, description) VALUES (?, ?, ?)'
    );
    const gc = seedData.global_config;
    insertConfig.run('exchange_rate_usd', gc.exchange_rate_usd, 'Tipo de cambio USD/MXN');
    insertConfig.run('supplies_factor', gc.supplies_factor, 'Factor de insumos/consumibles');
    insertConfig.run('fasar', gc.fasar, 'Factor de Salario Real');
    insertConfig.run('iva_rate', gc.iva_rate, 'Tasa de IVA (16%)');
    insertConfig.run('default_indutifin_pct', gc.default_indutifin_pct, '% INDUTIFIN default');

    // FASAR components as individual keys
    const fc = gc.fasar_components;
    insertConfig.run('fasar_imss_pct', fc.imss_pct, 'Cuota patronal IMSS');
    insertConfig.run('fasar_infonavit_pct', fc.infonavit_pct, 'INFONAVIT');
    insertConfig.run('fasar_sar_pct', fc.sar_pct, 'SAR');
    insertConfig.run('fasar_aguinaldo_days', fc.aguinaldo_days, 'Días de aguinaldo');
    insertConfig.run('fasar_aguinaldo_pct', fc.aguinaldo_pct, 'Aguinaldo %');
    insertConfig.run('fasar_vacaciones_days', fc.vacaciones_days, 'Días de vacaciones');
    insertConfig.run('fasar_vacaciones_pct', fc.vacaciones_pct, 'Vacaciones %');
    insertConfig.run('fasar_otras_pct', fc.otras_pct, 'Otras cargas %');
    insertConfig.run('fasar_total_pct', fc.total_pct, 'Total cargas %');
    console.log('  ✓ Global config inserted');

    // 2. Crew groups
    const insertCrewGroup = db.prepare(
      'INSERT INTO crew_groups (id, code, name, description, hours_per_day) VALUES (?, ?, ?, ?, ?)'
    );
    const insertCrewMember = db.prepare(
      'INSERT INTO crew_group_members (id, crew_group_id, role, biweekly_salary, pay_period_days, quantity, display_order) VALUES (?, ?, ?, ?, ?, ?, ?)'
    );
    const crewGroupIds = {};
    for (const cg of seedData.crew_groups) {
      const cgId = generateId();
      crewGroupIds[cg.code] = cgId;
      insertCrewGroup.run(cgId, cg.code, cg.name, cg.description, cg.hours_per_day);
      for (let i = 0; i < cg.members.length; i++) {
        const m = cg.members[i];
        insertCrewMember.run(generateId(), cgId, m.role, m.biweekly_salary, m.pay_period_days, m.quantity, i);
      }
    }
    console.log('  ✓ Crew groups inserted (' + seedData.crew_groups.length + ')');

    // 3. Machinery types
    const insertMachinery = db.prepare(
      'INSERT INTO machinery_types (id, code, name, description, hourly_rate) VALUES (?, ?, ?, ?, ?)'
    );
    const machineryIds = {};
    for (const mt of seedData.machinery_types) {
      const mtId = generateId();
      machineryIds[mt.code] = mtId;
      insertMachinery.run(mtId, mt.code, mt.name, mt.description, mt.hourly_rate);
    }
    console.log('  ✓ Machinery types inserted (' + seedData.machinery_types.length + ')');

    // 4. Budget
    const b = seedData.budget;
    const budgetId = generateId();
    db.prepare(
      `INSERT INTO budgets (id, folio, date, client_name, project_description, delivery_time, validity_days, warranty_years, payment_conditions, introductory_text, default_indutifin_pct, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(budgetId, b.folio, b.date, b.client_name, b.project_description, b.delivery_time, b.validity_days, b.warranty_years, b.payment_conditions, b.introductory_text || null, 40, b.status);
    console.log('  ✓ Budget created: ' + b.folio + ' - ' + b.client_name);

    // 5. Indirect cost config
    const indirectId = generateId();
    db.prepare(
      'INSERT INTO indirect_cost_configs (id, budget_id, config_json) VALUES (?, ?, ?)'
    ).run(indirectId, budgetId, JSON.stringify(seedData.indirect_cost_config));
    console.log('  ✓ Indirect cost config inserted');

    // 6. Sections, items, materials
    const insertSection = db.prepare(
      'INSERT INTO budget_sections (id, budget_id, name, display_order) VALUES (?, ?, ?, ?)'
    );
    const insertItem = db.prepare(
      `INSERT INTO budget_items (id, section_id, item_number, description, unit, quantity, crew_group_id, labor_hours_per_unit, machinery_type_id, machinery_hours_per_unit, indutifin_override, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const insertMaterial = db.prepare(
      `INSERT INTO budget_item_materials (id, budget_item_id, description, quantity, unit_cost, is_supplies, display_order)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    );

    let totalItems = 0;
    let totalMaterials = 0;
    const materialNames = new Set();

    for (const section of b.sections) {
      const sectionId = generateId();
      insertSection.run(sectionId, budgetId, section.name, section.display_order);

      for (const item of section.items) {
        const itemId = generateId();
        const crewId = item.crew_group_code ? crewGroupIds[item.crew_group_code] : null;
        const machId = item.machinery_type_code ? machineryIds[item.machinery_type_code] : null;
        insertItem.run(
          itemId, sectionId, item.item_number, item.description, item.unit, item.quantity,
          crewId, item.labor_hours_per_unit, machId, item.machinery_hours_per_unit,
          item.indutifin_pct, item.display_order
        );
        totalItems++;

        for (const mat of item.materials) {
          insertMaterial.run(
            generateId(), itemId, mat.description, mat.quantity, mat.unit_cost,
            mat.is_supplies ? 1 : 0, mat.display_order
          );
          totalMaterials++;
          if (!mat.is_supplies) {
            materialNames.add(mat.description);
          }
        }
      }
    }
    console.log('  ✓ Sections: ' + b.sections.length + ', Items: ' + totalItems + ', Materials: ' + totalMaterials);

    // 7. Build material catalog from unique materials
    const insertCatalog = db.prepare(
      'INSERT INTO material_catalog (id, name, category, default_unit_cost) VALUES (?, ?, ?, ?)'
    );

    // Categorize materials
    const categories = {
      'CABLE': 'Cables y Conductores',
      'TUBO': 'Tubería y Canalización',
      'CONECTOR': 'Conectores y Accesorios',
      'CONDULET': 'Conectores y Accesorios',
      'COPLE': 'Conectores y Accesorios',
      'CURVA': 'Conectores y Accesorios',
      'MONITOR': 'Conectores y Accesorios',
      'ABRAZADERA': 'Fijación',
      'SOPORTE': 'Fijación',
      'TAQUETE': 'Fijación',
      'TORNILLO': 'Fijación',
      'INTERRUPTOR': 'Protección y Control',
      'ITM': 'Protección y Control',
      'BREAKER': 'Protección y Control',
      'PASTILLA': 'Protección y Control',
      'TABLERO': 'Tableros',
      'CCB': 'Tableros',
      'VARILLA': 'Puesta a Tierra',
      'SOLDADURA': 'Puesta a Tierra',
      'ZAPATA': 'Puesta a Tierra',
      'LUMINARIA': 'Iluminación',
      'TRANSFORMADOR': 'Equipos Principales',
      'CONTACTO': 'Material Eléctrico',
      'APAGADOR': 'Material Eléctrico',
      'CHALUPA': 'Material Eléctrico',
      'TAPA': 'Material Eléctrico',
    };

    // Collect latest costs per material
    const materialCosts = {};
    for (const section of b.sections) {
      for (const item of section.items) {
        for (const mat of item.materials) {
          if (!mat.is_supplies) {
            materialCosts[mat.description] = mat.unit_cost;
          }
        }
      }
    }

    for (const name of materialNames) {
      let category = 'General';
      for (const [keyword, cat] of Object.entries(categories)) {
        if (name.toUpperCase().includes(keyword)) {
          category = cat;
          break;
        }
      }
      insertCatalog.run(generateId(), name, category, materialCosts[name] || 0);
    }
    console.log('  ✓ Material catalog: ' + materialNames.size + ' unique materials');
  });

  console.log('Seeding database...');
  transaction();
  console.log('Done! Database seeded successfully.');
}

seed();
