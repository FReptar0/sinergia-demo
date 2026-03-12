import { useState, useEffect, useCallback } from 'react';
import { fetchCrewGroups, fetchGlobalConfig, updateCrewGroup, updateCrewGroupMember } from '../lib/api';
import InlineEdit from '../components/shared/InlineEdit';
import CurrencyDisplay from '../components/shared/CurrencyDisplay';
import { formatCurrency } from '../lib/formatters';

export default function CrewConfigPage() {
  const [groups, setGroups] = useState([]);
  const [fasar, setFasar] = useState(1.4682);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const [crewData, configData] = await Promise.all([fetchCrewGroups(), fetchGlobalConfig()]);
      setGroups(crewData);
      if (configData.fasar) setFasar(Number(configData.fasar.value));
    } catch (err) {
      console.error('Error loading crew config:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadData(); }, [loadData]);

  const handleUpdateGroup = async (groupId, field, value) => {
    await updateCrewGroup(groupId, { [field]: value });
    await loadData();
  };

  const handleUpdateMember = async (memberId, field, value) => {
    await updateCrewGroupMember(memberId, { [field]: value });
    await loadData();
  };

  if (loading) {
    return <div className="p-8 text-center text-gray-500">Cargando configuración de cuadrillas...</div>;
  }

  return (
    <div className="p-3 sm:p-4 lg:p-6">
      <h2 className="text-xl font-bold text-gray-900 mb-4">Configuración de Cuadrillas</h2>

      {/* FASAR info */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg px-4 py-2 mb-6 text-sm text-blue-800 flex flex-wrap items-center gap-2">
        <span className="font-semibold">FASAR:</span>
        <span className="font-mono">{fasar.toFixed(4)}</span>
        <span className="text-blue-600 text-xs">(Factor de salario real aplicado a todos los cálculos de mano de obra)</span>
      </div>

      {/* Crew group cards */}
      <div className="space-y-4">
        {groups.map((group) => (
          <div key={group.id} className="rounded-lg overflow-hidden border border-gray-200">
            {/* Header */}
            <div className="bg-gray-800 text-white px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <span className="bg-gray-600 text-gray-200 text-xs font-mono px-2 py-0.5 rounded">{group.code}</span>
                <div onClick={(e) => e.stopPropagation()}>
                  <InlineEdit
                    value={group.name}
                    onSave={(val) => handleUpdateGroup(group.id, 'name', val)}
                    className="text-white font-semibold text-sm"
                  />
                </div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-400">Hrs/día:</span>
                  <div onClick={(e) => e.stopPropagation()}>
                    <InlineEdit
                      value={group.hours_per_day}
                      type="number"
                      onSave={(val) => handleUpdateGroup(group.id, 'hours_per_day', val)}
                      className="text-white font-mono w-12 text-right"
                    />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-400 text-sm">Tarifa/hr:</span>
                  <CurrencyDisplay amount={group.hourly_rate} className="text-[#F7941D] font-bold" />
                </div>
              </div>
            </div>

            {/* Members table */}
            <div className="bg-white overflow-x-auto">
              <table className="min-w-[600px] w-full">
                <thead>
                  <tr className="bg-gray-100 text-xs font-semibold text-gray-600 uppercase tracking-wider">
                    <th className="py-2 px-3 text-left">Rol</th>
                    <th className="py-2 px-3 text-right w-40">Salario Catorcenal</th>
                    <th className="py-2 px-3 text-center w-28">Días Periodo</th>
                    <th className="py-2 px-3 text-center w-20">Cant</th>
                    <th className="py-2 px-3 text-right w-36">Contribución/día</th>
                  </tr>
                </thead>
                <tbody>
                  {group.members?.map((member) => {
                    const dailyContribution = (member.biweekly_salary / member.pay_period_days) * fasar * member.quantity;
                    return (
                      <tr key={member.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-2 px-3 text-sm">{member.role}</td>
                        <td className="py-2 px-3 text-sm font-mono tabular-nums text-right">
                          <InlineEdit
                            value={member.biweekly_salary}
                            type="number"
                            formatDisplay={formatCurrency}
                            onSave={(val) => handleUpdateMember(member.id, 'biweekly_salary', val)}
                            className="text-right"
                          />
                        </td>
                        <td className="py-2 px-3 text-sm font-mono tabular-nums text-center">
                          {member.pay_period_days}
                        </td>
                        <td className="py-2 px-3 text-sm font-mono tabular-nums text-center">
                          <InlineEdit
                            value={member.quantity}
                            type="number"
                            onSave={(val) => handleUpdateMember(member.id, 'quantity', val)}
                            className="text-center"
                          />
                        </td>
                        <td className="py-2 px-3 text-sm font-mono tabular-nums text-right text-gray-500">
                          {formatCurrency(dailyContribution)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
