import api from './api';

const recommendationService = {
  async generateForStudent(studentId) {
    const { data } = await api.post(`/recommendations/${studentId}`);
    return data;
  },
};

export default recommendationService;
