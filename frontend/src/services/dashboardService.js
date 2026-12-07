import api from './api';

const dashboardService = {
  async getSummary() {
    const { data } = await api.get('/dashboard/summary');
    return data;
  },

  async getRiskDistribution() {
    const { data } = await api.get('/dashboard/risk-distribution');
    return data;
  },

  async getPerformanceDistribution() {
    const { data } = await api.get('/dashboard/performance-distribution');
    return data;
  },

  async getAnalytics() {
    const { data } = await api.get('/dashboard/analytics');
    return data;
  },

  async getScoringConfig() {
    const { data } = await api.get('/dashboard/config');
    return data;
  },
};

export default dashboardService;
