import React, { useState, useEffect } from 'react';
import { Clock, CheckCircle, Layers } from 'lucide-react';
import Sidebar from './Sidebar';
import axios from 'axios';
import { URL } from '../../../url';
import { useNavigate } from 'react-router-dom';

const AdminDashboard = () => {
  const [metrics, setMetrics] = useState({
    ongoingProjects: 0,
    completedProjects: 0,
    totalProjects: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Check if user is admin
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role !== 'Admin') {
      navigate('/');
      return;
    }
  }, [navigate]);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        setError(null);
        console.log('Fetching metrics from:', URL + '/projects/metrics');
        
        const token = localStorage.getItem('token'); // Add if you use authentication
        const config = token ? { headers: { Authorization: `Bearer ${token}` } } : {};
        
        const response = await axios.get(URL + '/projects/metrics', config);
        console.log('Metrics response:', response.data);
        
        setMetrics(response.data);
      } catch (error) {
        console.error('Error fetching metrics:', error);
        const errorMessage = error.response?.data?.message || error.message || 'Failed to fetch metrics';
        setError(errorMessage);
        
        // Log detailed error information
        if (error.response) {
          console.error('Response status:', error.response.status);
          console.error('Response data:', error.response.data);
        } else if (error.request) {
          console.error('No response received:', error.request);
        }
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  const metricCards = [
    { title: 'Ongoing Projects', value: metrics.ongoingProjects, icon: <Clock className="w-6 h-6 text-blue-600" />, color: 'blue' },
    { title: 'Completed Projects', value: metrics.completedProjects, icon: <CheckCircle className="w-6 h-6 text-green-600" />, color: 'green' },
    { title: 'Total Projects', value: metrics.totalProjects, icon: <Layers className="w-6 h-6 text-purple-600" />, color: 'purple' },
  ];

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeItem="dashboard" />
      <div className="flex-1 p-6">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Admin Dashboard</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            <strong>Error: </strong>{error}
          </div>
        )}
        
        {loading ? (
          <div className="flex justify-center items-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2">Loading metrics...</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {metricCards.map((card, index) => (
              <div key={index} className="bg-white rounded-lg shadow p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-2 bg-${card.color}-50 rounded-lg`}>
                    {card.icon}
                  </div>
                </div>
                <h3 className="text-lg font-semibold text-gray-800 mb-2">{card.title}</h3>
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;