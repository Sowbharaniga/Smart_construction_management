import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { ArrowLeft, Download, Calendar } from 'lucide-react';
import axios from 'axios';
import Sidebar from './Sidebar';
import { URL } from '../../../url';

const FullProgressView = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [divisionProgress, setDivisionProgress] = useState([]);
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeChart, setActiveChart] = useState('bar'); // 'bar' or 'pie'

  // Demo data for fallback
  const demoProgressData = [
    { name: 'Foundation', progress: 85, color: '#3B82F6' },
    { name: 'Structure', progress: 65, color: '#10B981' },
    { name: 'Finishing', progress: 45, color: '#F59E0B' },
    { name: 'Electrical', progress: 70, color: '#EF4444' },
    { name: 'Plumbing', progress: 60, color: '#8B5CF6' },
    { name: 'Painting', progress: 30, color: '#06B6D4' },
    { name: 'Flooring', progress: 25, color: '#84CC16' },
    { name: 'Landscaping', progress: 15, color: '#F97316' }
  ];

  useEffect(() => {
    const fetchProgressData = async () => {
      try {
        const token = localStorage.getItem('token');
        
        // Try to fetch real data
        if (token) {
          try {
            const response = await axios.get(`${URL}/progress/project/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            
            if (response.data && Array.isArray(response.data)) {
              const processedData = response.data.map(item => ({
                name: item.division,
                progress: item.progress || 0,
                color: getRandomColor()
              }));
              setDivisionProgress(processedData);
            }
          } catch (error) {
            console.log('Using demo progress data');
            setDivisionProgress(demoProgressData);
          }
        } else {
          setDivisionProgress(demoProgressData);
        }

        // Fetch project details
        if (token) {
          try {
            const projectResponse = await axios.get(`${URL}/projects/${id}`, {
              headers: { Authorization: `Bearer ${token}` }
            });
            setProject(projectResponse.data.project || projectResponse.data);
          } catch (error) {
            console.log('Using demo project data');
          }
        }

      } catch (error) {
        console.error('Error fetching progress data:', error);
        setDivisionProgress(demoProgressData);
      } finally {
        setLoading(false);
      }
    };

    fetchProgressData();
  }, [id]);

  const getRandomColor = () => {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  const calculateTotalProgress = () => {
    if (divisionProgress.length === 0) return 0;
    return Math.round(divisionProgress.reduce((acc, curr) => acc + curr.progress, 0) / divisionProgress.length);
  };

  const handleExport = () => {
    // Simple export functionality - in real app, you might generate PDF/Excel
    const dataStr = JSON.stringify(divisionProgress, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `progress-data-${id}.json`;
    link.click();
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-lg text-gray-600 mb-4">Loading progress data...</div>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  const totalProgress = calculateTotalProgress();

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeItem="projects" />
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <div className="bg-white shadow-sm border-b border-gray-200 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center mb-4 lg:mb-0">
              <button
                onClick={() => navigate(-1)}
                className="mr-4 p-2 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <ArrowLeft className="w-5 h-5 text-gray-600" />
              </button>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  {project?.name || project?.projectName || 'Project'} Progress Overview
                </h1>
                <p className="text-gray-600 mt-1">
                  Detailed progress analysis for all divisions
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="bg-green-50 border border-green-200 rounded-lg px-4 py-2">
                <p className="text-sm text-green-600">Overall Progress</p>
                <p className="text-xl font-bold text-green-700">{totalProgress}%</p>
              </div>
              <button
                onClick={handleExport}
                className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>

        {/* Progress Summary Cards */}
        <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {divisionProgress.slice(0, 4).map((division, index) => (
            <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-800">{division.name}</h3>
                <div 
                  className="w-3 h-3 rounded-full"
                  style={{ backgroundColor: division.color }}
                ></div>
              </div>
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-2xl font-bold text-gray-900">{division.progress}%</p>
                  <p className="text-sm text-gray-500">Completed</p>
                </div>
                <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full rounded-full"
                    style={{ 
                      width: `${division.progress}%`,
                      backgroundColor: division.color
                    }}
                  ></div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Chart Container */}
        <div className="p-6">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            {/* Chart Controls */}
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
              <h2 className="text-xl font-bold text-gray-800 mb-4 lg:mb-0">
                Progress Visualization
              </h2>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveChart('bar')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeChart === 'bar'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Bar Chart
                </button>
                <button
                  onClick={() => setActiveChart('pie')}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    activeChart === 'pie'
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  Pie Chart
                </button>
              </div>
            </div>

            {/* Chart */}
            <div className="h-96">
              {activeChart === 'bar' ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={divisionProgress}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis 
                      dataKey="name" 
                      stroke="#6b7280"
                      fontSize={12}
                      angle={-45}
                      textAnchor="end"
                      height={80}
                    />
                    <YAxis 
                      domain={[0, 100]} 
                      stroke="#6b7280"
                      fontSize={12}
                    />
                    <Tooltip 
                      formatter={(value) => [`${value}%`, 'Progress']}
                      labelStyle={{ color: '#374151', fontWeight: 'bold' }}
                    />
                    <Legend />
                    <Bar 
                      dataKey="progress" 
                      name="Progress %"
                      radius={[4, 4, 0, 0]}
                    >
                      {divisionProgress.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={divisionProgress}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, progress }) => `${name}: ${progress}%`}
                      outerRadius={120}
                      fill="#8884d8"
                      dataKey="progress"
                      nameKey="name"
                    >
                      {divisionProgress.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`${value}%`, 'Progress']} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Progress Details Table */}
            <div className="mt-8">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Detailed Progress Breakdown</h3>
              <div className="overflow-hidden border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Division
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Progress
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Bar
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {divisionProgress.map((division, index) => (
                      <tr key={index} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div 
                              className="w-3 h-3 rounded-full mr-3"
                              style={{ backgroundColor: division.color }}
                            ></div>
                            <span className="font-medium text-gray-900">{division.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-lg font-semibold text-gray-900">
                            {division.progress}%
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            division.progress >= 80 ? 'bg-green-100 text-green-800' :
                            division.progress >= 50 ? 'bg-yellow-100 text-yellow-800' :
                            'bg-red-100 text-red-800'
                          }`}>
                            {division.progress >= 80 ? 'Completed' :
                             division.progress >= 50 ? 'In Progress' :
                             'Not Started'}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="w-32 h-3 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className="h-full rounded-full transition-all duration-500"
                              style={{ 
                                width: `${division.progress}%`,
                                backgroundColor: division.color
                              }}
                            ></div>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FullProgressView;