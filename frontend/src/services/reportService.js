import api from './api';

const reportService = {
  async getReportStudents({ search = '', riskLevel = '' } = {}) {
    const params = {};
    if (search.trim()) params.search = search.trim();
    if (riskLevel) params.riskLevel = riskLevel;
    const { data } = await api.get('/reports/students', { params });
    return data;
  },

  async downloadCsv({ search = '', riskLevel = '' } = {}) {
    const params = { format: 'csv' };
    if (search.trim()) params.search = search.trim();
    if (riskLevel) params.riskLevel = riskLevel;

    const response = await api.get('/reports/students', {
      params,
      responseType: 'blob',
    });

    const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const dateStr = new Date().toISOString().slice(0, 10);
    link.setAttribute('download', `student-performance-report-${dateStr}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
};

export default reportService;
