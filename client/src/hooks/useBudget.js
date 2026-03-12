import { useState, useEffect, useCallback } from 'react';
import { fetchBudget, fetchCrewGroups, fetchMachinery } from '../lib/api';

export function useBudget(id) {
  const [budget, setBudget] = useState(null);
  const [crewGroups, setCrewGroups] = useState([]);
  const [machineryTypes, setMachineryTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadBudget = useCallback(async () => {
    if (!id) return;
    try {
      const data = await fetchBudget(id);
      setBudget(data);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  // Load everything on mount
  useEffect(() => {
    async function init() {
      setLoading(true);
      setError(null);
      try {
        const [budgetData, crews, machines] = await Promise.all([
          fetchBudget(id),
          fetchCrewGroups(),
          fetchMachinery()
        ]);
        setBudget(budgetData);
        setCrewGroups(crews);
        setMachineryTypes(machines);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    if (id) init();
  }, [id]);

  // refresh only re-fetches the budget (config is stable)
  const refresh = useCallback(async () => {
    try {
      const data = await fetchBudget(id);
      setBudget(data);
    } catch (err) {
      setError(err.message);
    }
  }, [id]);

  return { budget, crewGroups, machineryTypes, loading, error, refresh };
}
