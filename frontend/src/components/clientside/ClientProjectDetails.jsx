import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import axios from 'axios';
import Header from './Header';
import Footer from './Footer';
import { URL } from '../../../url';
import { DEFAULT_PROJECT_IMAGE } from '../../constants/images';

const ClientProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [divisionProgress, setDivisionProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const token = localStorage.getItem('token');
        if (!token) {
          navigate('/login');
          throw new Error('Please log in to view project details.');
        }
        
        console.log('🔍 Fetching project details for ID:', id);
        
        // Fetch project details
        const response = await axios.get(`${URL}/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        console.log('✅ Project response:', response.data);
        const projectData = response.data.project || response.data;
        setProject(projectData);

        // Fetch progress records - FIXED ENDPOINT
        console.log('🔍 Fetching progress records...');
        const progressResponse = await axios.get(`${URL}/progress/project/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        console.log('✅ Progress response:', progressResponse.data);
        
        const progressRecords = progressResponse.data.progressRecords || 
                               progressResponse.data.data || 
                               progressResponse.data || 
                               [];
        
        console.log('📊 Progress records:', progressRecords);

        // Calculate latest progress per division - FIXED LOGIC
        const progressMap = {};
        
        // Initialize all divisions with 0 progress
        if (projectData.divisions && Array.isArray(projectData.divisions)) {
          projectData.divisions.forEach((division) => {
            progressMap[division] = 0;
          });
        }

        // Update with actual progress from records
        progressRecords.forEach((record) => {
          const division = record.division;
          const progress = record.progress;
          const recordDate = new Date(record.date);
          
          // Only update if this record is newer or if no record exists
          if (!progressMap[division] || recordDate > new Date(progressMap[division].date || 0)) {
            progressMap[division] = {
              progress: progress,
              date: record.date
            };
          }
        });

        // Convert to array for chart
        const tempDivisionProgress = Object.keys(progressMap).map((division) => {
          const progressData = progressMap[division];
          return {
            name: division,
            progress: typeof progressData === 'object' ? progressData.progress : progressData,
          };
        });
        
        setDivisionProgress(tempDivisionProgress);
        console.log('📈 Processed division progress:', tempDivisionProgress);

      } catch (error) {
        console.error('❌ Error fetching project details:', {
          message: error.message,
          response: error.response?.data,
          status: error.response?.status
        });
        
        if (error.response?.status === 401) {
          setError('Session expired. Please login again.');
          localStorage.removeItem('token');
          navigate('/login');
        } else if (error.response?.status === 404) {
          setError('Project not found.');
        } else {
          setError(error.response?.data?.message || 'Failed to fetch project details');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [id, navigate]);

  // Calculate total progress
  const totalProgress = divisionProgress.length > 0
    ? Math.round(
        divisionProgress.reduce((acc, curr) => acc + curr.progress, 0) / divisionProgress.length
      )
    : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex h-64 items-center justify-center pt-24">
          <div className="text-2xl font-semibold text-gray-700">Loading project details...</div>
        </div>
        <Footer />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center pt-24 p-8">
          <div className="text-2xl font-semibold text-red-500 mb-4">{error}</div>
          <button
            onClick={() => navigate('/clientdashboard')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex flex-col items-center justify-center pt-24 p-8">
          <div className="text-2xl font-semibold text-gray-700 mb-4">Project not found.</div>
          <button
            onClick={() => navigate('/clientdashboard')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-8 pt-24 max-w-7xl mx-auto">
        {/* Project Header */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="relative w-full md:w-1/3 h-64">
              <img
                src={project.imageUrl || DEFAULT_PROJECT_IMAGE}
                alt={project.projectName || project.name}
                className="w-full h-full object-cover rounded-lg"
                onError={(e) => {
                  e.target.src = DEFAULT_PROJECT_IMAGE;
                  e.target.onerror = null;
                }}
              />
              <div className="absolute inset-0 bg-black bg-opacity-10 rounded-lg"></div>
              {project.status && (
                <div className={`absolute top-4 right-4 px-3 py-1 rounded-full text-sm font-medium ${
                  project.status === 'ongoing' ? 'bg-blue-100 text-blue-800' : 
                  project.status === 'completed' ? 'bg-green-100 text-green-800' : 
                  'bg-yellow-100 text-yellow-800'
                }`}>
                  {project.status.charAt(0).toUpperCase() + project.status.slice(1)}
                </div>
              )}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold text-[#002333] mb-4">
                {project.projectName || project.name}
              </h1>

              {/* Project Details Section */}
              <div>
                <h2 className="text-lg font-semibold text-[#002333] mb-2">Project Details</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-gray-600">Start Date:</p>
                    <p className="font-semibold">
                      {new Date(project.startingDate || project.startDate).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Project Status:</p>
                    <p className="font-semibold capitalize">{project.status}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Deadline:</p>
                    <p className="font-semibold">
                      {new Date(project.deadline).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">Location:</p>
                    <p className="font-semibold">{project.location}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Project Divisions:</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {project.divisions && project.divisions.map((division, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                        >
                          {division}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <p className="text-gray-600">Project Cost:</p>
                    <p className="font-semibold">₱{parseFloat(project.cost || project.projectCost || 0).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Total Land Area:</p>
                    <p className="font-semibold">{project.totalLandArea}</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Type of Construction:</p>
                    <p className="font-semibold">{project.typeOfConstruction || project.projectType}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Chart */}
        {divisionProgress.length > 0 && (
          <div className="bg-white rounded-xl shadow-md p-6 mb-8">
            <h2 className="text-2xl font-semibold text-[#002333] mb-4">Progress by Division</h2>
            <div className="overflow-x-auto">
              <BarChart width={600} height={300} data={divisionProgress}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis domain={[0, 100]} />
                <Tooltip formatter={(value) => [`${value}%`, 'Progress']} />
                <Bar dataKey="progress" fill="#FFA500" />
              </BarChart>
            </div>
          </div>
        )}

        {/* Total Progress */}
        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <h2 className="text-2xl font-semibold text-[#002333] mb-4">Project Summary</h2>
          <div className="mt-4 space-y-4">
            <div className="p-4 bg-orange-100 rounded-lg">
              <p className="text-center text-lg">
                Overall Progress: <span className="font-bold">{totalProgress}%</span>
              </p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end mt-8 gap-4">
          <button
            onClick={() => navigate('/clientdashboard')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ClientProjectDetails;