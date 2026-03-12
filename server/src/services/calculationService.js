/**
 * Server-side calculation service for budget cost computations.
 * Mirrors the business rules from BUSINESS_RULES.md
 */

/**
 * Calculate crew hourly rate from members, FASAR, and hours per day.
 */
export function calculateCrewHourlyRate(members, fasar, hoursPerDay) {
  let totalDaily = 0;
  for (const m of members) {
    const dailySalary = m.biweekly_salary / m.pay_period_days;
    const integratedDaily = dailySalary * fasar;
    totalDaily += integratedDaily * m.quantity;
  }
  return hoursPerDay > 0 ? totalDaily / hoursPerDay : 0;
}

/**
 * Calculate total material cost for a concept.
 */
export function calculateMaterialsCost(materials) {
  return materials.reduce((sum, m) => sum + m.quantity * m.unit_cost, 0);
}

/**
 * Calculate integrated unit cost (CUI).
 */
export function calculateIntegratedUnitCost(materialCost, laborHours, crewHourlyRate, machHours, machRate) {
  const laborCost = laborHours * crewHourlyRate;
  const machCost = machHours * machRate;
  return materialCost + laborCost + machCost;
}

/**
 * Calculate sale price from CUI and INDUTIFIN %.
 */
export function calculateSalePrice(cui, indutifinPct) {
  return cui * (1 + indutifinPct / 100);
}
