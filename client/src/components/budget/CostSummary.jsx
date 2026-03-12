import { formatCurrency } from '../../lib/formatters';

export default function CostSummary({ calculated, quantity, laborHours, crewGroup, machineryHours, machineryType }) {
  if (!calculated) return null;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-sm">
      <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Resumen de Costos</h4>

      <div className="space-y-1">
        {/* Materiales */}
        <div className="flex justify-between">
          <span className="text-gray-600">Materiales</span>
          <span className="font-mono tabular-nums text-right">{formatCurrency(calculated.material_cost)}</span>
        </div>

        {/* Mano de Obra */}
        <div className="flex justify-between">
          <span className="text-gray-600">
            Mano de Obra
            {crewGroup && <span className="text-gray-400 ml-1">({crewGroup.code})</span>}
          </span>
          <span className="font-mono tabular-nums text-right">
            {crewGroup && (
              <span className="text-gray-400 text-xs mr-2">
                {laborHours} hrs &times; {formatCurrency(crewGroup.hourly_rate)}/hr
              </span>
            )}
            {formatCurrency(calculated.labor_cost)}
          </span>
        </div>

        {/* Maquinaria (solo si existe) */}
        {machineryType && (
          <div className="flex justify-between">
            <span className="text-gray-600">
              Maquinaria
              <span className="text-gray-400 ml-1">({machineryType.code})</span>
            </span>
            <span className="font-mono tabular-nums text-right">
              <span className="text-gray-400 text-xs mr-2">
                {machineryHours} hrs &times; {formatCurrency(machineryType.hourly_rate)}/hr
              </span>
              {formatCurrency(calculated.machinery_cost)}
            </span>
          </div>
        )}

        {/* Separador */}
        <hr className="border-gray-300 my-1" />

        {/* CUI */}
        <div className="flex justify-between font-semibold">
          <span>CUI</span>
          <span className="font-mono tabular-nums text-right">{formatCurrency(calculated.integrated_unit_cost)}</span>
        </div>

        {/* INDUTIFIN */}
        <div className="flex justify-between text-gray-600">
          <span>INDUTIFIN</span>
          <span className="font-mono tabular-nums text-right">{calculated.indutifin_pct}%</span>
        </div>

        {/* P.V. Unitario */}
        <div className="flex justify-between font-semibold">
          <span>P.V. Unitario</span>
          <span className="font-mono tabular-nums text-right">{formatCurrency(calculated.sale_unit_price)}</span>
        </div>

        {/* P.V. Total */}
        <div className="flex justify-between font-bold text-lg text-[#F7941D]">
          <span>P.V. Total</span>
          <span className="font-mono tabular-nums text-right">{formatCurrency(calculated.sale_total_price)}</span>
        </div>
      </div>
    </div>
  );
}
