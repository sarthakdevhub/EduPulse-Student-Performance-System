import api from './api';

const studentService = {
  async getStudents({ search = '', riskLevel = '', course = '', page = 0, size = 10, sortBy = 'createdAt', sortDir = 'desc' } = {}) {
    const params = { page, size, sortBy, sortDir };
    if (search.trim()) params.search = search.trim();
    if (riskLevel) params.riskLevel = riskLevel;
    if (course) params.course = course;
    const { data } = await api.get('/students', { params });
    return data;
  },

  async getAllStudents() {
    const { data } = await api.get('/students/all');
    return data;
  },

  async getCourses() {
    const { data } = await api.get('/students/courses');
    return data;
  },

  async getStudentById(id) {
    const { data } = await api.get(`/students/${id}`);
    return data;
  },

  async createStudent(payload) {
    const { data } = await api.post('/students', payload);
    return data;
  },

  async updateStudent(id, payload) {
    const { data } = await api.put(`/students/${id}`, payload);
    return data;
  },

  async deleteStudent(id) {
    const { data } = await api.delete(`/students/${id}`);
    return data;
  },
};

export default studentService;
