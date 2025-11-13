import axios from 'axios';
import { URL } from '../../url';

class ProgressAPI {
  static async getProjectProgress(projectId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${URL}/progress/project/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching project progress:', error);
      throw error;
    }
  }

  static async updateProgress(projectId, progressData) {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();
      
      // Append progress data
      Object.keys(progressData).forEach(key => {
        if (key === 'media' && Array.isArray(progressData[key])) {
          progressData[key].forEach(file => formData.append('media', file));
        } else {
          formData.append(key, progressData[key]);
        }
      });

      const response = await axios.post(`${URL}/progress/${projectId}/progress`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}` 
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error updating progress:', error);
      throw error;
    }
  }

  static async getProgressHistory(projectId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${URL}/progress/${projectId}/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching progress history:', error);
      throw error;
    }
  }

  static async calculateAutoProgress(projectId) {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${URL}/progress/${projectId}/calculate`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      return response.data;
    } catch (error) {
      console.error('Error calculating auto progress:', error);
      throw error;
    }
  }
}

export default ProgressAPI;