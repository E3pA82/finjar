import { useData } from '../context/DataContext';

export function useDashboard() {
  const {
    dashboardStats,
    dashboardLoading,
    refreshDashboard,
    refreshAll,
  } = useData();

  return {
    stats: dashboardStats,
    isLoading: dashboardLoading,
    refresh: refreshDashboard,
    refreshAll,
  };
}