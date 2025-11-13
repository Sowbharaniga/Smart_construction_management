import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Footer from './Footer';
import Header from './Header';
import { URL } from '../../../url';
import { DEFAULT_PROJECT_IMAGE } from '../../constants/images';

const ClientDashboard = () => {
  const navigate = useNavigate();
  const [projects, setProjects] = useState([]);
  const [projectProgress, setProjectProgress] = useState({}); // Store progress for each project
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('All');

  useEffect(() => {
    const fetchProjectsAndProgress = async () => {
      try {
        const user = JSON.parse(localStorage.getItem('user'));
        const token = localStorage.getItem('token');

        if (!user || !user.id || !token) {
          console.error('Missing user data or token:', { user, token });
          setError('Please log in to view your projects.');
          navigate('/login');
          return;
        }

        console.log('🔍 Fetching client projects...');

        // Fetch client projects
        const response = await axios.get(`${URL}/projects/client/projects`, {
          headers: { 
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          params: { clientId: user.id }
        });

        console.log('✅ Projects response:', response.data);
        
        if (response.data.projects) {
          const projectsData = response.data.projects;
          setProjects(projectsData);
          
          // Calculate progress for each project
          await calculateProgressForAllProjects(projectsData, token);
        } else {
          console.warn('No projects found in response');
          setProjects([]);
          setLoading(false);
        }
      } catch (err) {
        console.error('❌ Fetch Projects Error:', {
          message: err.message,
          response: err.response?.data,
          status: err.response?.status
        });
        
        if (err.response?.status === 401) {
          setError('Your session has expired. Please log in again.');
          navigate('/login');
          return;
        }
        
        setError(err.response?.data?.message || 'Failed to fetch projects.');
        setLoading(false);
      }
    };

    const calculateProgressForAllProjects = async (projects, token) => {
      const progressMap = {};
      
      try {
        // Calculate progress for each project
        for (const project of projects) {
          try {
            console.log(`📊 Calculating progress for project: ${project.projectName}`);
            
            // METHOD 1: Try to fetch progress records from API
            let overallProgress = 0;
            
            try {
              const progressResponse = await axios.get(`${URL}/progress/project/${project._id}`, {
                headers: { Authorization: `Bearer ${token}` },
              });
              
              console.log(`📈 Progress API response for ${project._id}:`, progressResponse.data);
              
              const progressRecords = progressResponse.data.progressRecords || 
                                     progressResponse.data.data || 
                                     progressResponse.data || 
                                     [];
              
              overallProgress = calculateOverallProgress(progressRecords, project.divisions);
              console.log(`✅ Calculated progress for ${project.projectName}: ${overallProgress}%`);
              
            } catch (progressError) {
              console.warn(`⚠️ Could not fetch progress for ${project._id}, using fallback:`, progressError.message);
              
              // METHOD 2: Fallback - check if project has progress data embedded
              if (project.progressUpdates && Array.isArray(project.progressUpdates) && project.progressUpdates.length > 0) {
                overallProgress = calculateProgressFromUpdates(project.progressUpdates, project.divisions);
                console.log(`🔄 Using embedded progress data: ${overallProgress}%`);
              } else {
                // METHOD 3: Final fallback - estimate based on status
                overallProgress = estimateProgressFromStatus(project.status);
                console.log(`📝 Estimated progress from status: ${overallProgress}%`);
              }
            }
            
            progressMap[project._id] = overallProgress;
            
          } catch (error) {
            console.error(`❌ Error calculating progress for ${project._id}:`, error);
            progressMap[project._id] = 0; // Default to 0%
          }
        }
        
        setProjectProgress(progressMap);
        console.log('🎯 Final progress map:', progressMap);
        
      } catch (error) {
        console.error('❌ Error in progress calculation:', error);
      } finally {
        setLoading(false);
      }
    };

    // Calculate overall progress from progress records
    const calculateOverallProgress = (progressRecords, divisions) => {
      if (!divisions || divisions.length === 0) return 0;
      if (!progressRecords || progressRecords.length === 0) return 0;
      
      console.log(`   Divisions: ${divisions.length}, Records: ${progressRecords.length}`);
      
      const divisionProgress = {};
      
      // Initialize all divisions with 0 progress
      divisions.forEach(division => {
        divisionProgress[division] = 0;
      });
      
      // Find latest progress for each division
      progressRecords.forEach(record => {
        const division = record.division;
        const progress = parseInt(record.progress) || 0;
        const recordDate = new Date(record.date || record.dateUpdated || record.createdAt);
        
        if (divisionProgress.hasOwnProperty(division)) {
          // Only update if this record is newer or has higher progress
          const currentDate = divisionProgress[division].date ? new Date(divisionProgress[division].date) : 0;
          if (!divisionProgress[division].date || recordDate > currentDate) {
            divisionProgress[division] = {
              progress: progress,
              date: recordDate
            };
          }
        }
      });
      
      // Calculate average progress across all divisions
      const progressValues = Object.values(divisionProgress).map(item => 
        typeof item === 'object' ? item.progress : item
      );
      
      const totalProgress = progressValues.reduce((sum, progress) => sum + progress, 0);
      const averageProgress = Math.round(totalProgress / divisions.length);
      
      console.log(`   Division progress:`, progressValues, `Average: ${averageProgress}%`);
      
      return Math.min(100, Math.max(0, averageProgress)); // Ensure between 0-100
    };

    // Calculate progress from embedded updates (fallback method)
    const calculateProgressFromUpdates = (progressUpdates, divisions) => {
      if (!progressUpdates || progressUpdates.length === 0) return 0;
      if (!divisions || divisions.length === 0) return 0;
      
      const totalProgress = progressUpdates.reduce((sum, update) => sum + (update.progress || 0), 0);
      const averageProgress = Math.round(totalProgress / progressUpdates.length);
      
      return Math.min(100, averageProgress);
    };

    // Estimate progress based on project status (final fallback)
    const estimateProgressFromStatus = (status) => {
      switch (status?.toLowerCase()) {
        case 'completed':
          return 100;
        case 'ongoing':
          return 30; // Default ongoing progress
        case 'pending':
          return 10;
        default:
          return 0;
      }
    };

    fetchProjectsAndProgress();

    // Cleanup event listeners
    const handleUpdateUnviewedCount = (event) => {
      const newTotalUnviewed = event.detail;
      setProjects((prevProjects) =>
        prevProjects.map((project) => ({
          ...project,
          unviewedCount: project.unviewedCount > 0 ? Math.max(0, project.unviewedCount - 1) : 0,
        }))
      );
      window.dispatchEvent(new CustomEvent('updateUnviewedCount', { detail: newTotalUnviewed }));
    };

    window.addEventListener('updateUnviewedCount', handleUpdateUnviewedCount);

    return () => {
      window.removeEventListener('updateUnviewedCount', handleUpdateUnviewedCount);
    };
  }, [navigate]);

  const filteredProjects = filter === 'All'
    ? projects
    : projects.filter((project) => project.status?.toLowerCase() === filter.toLowerCase());

  const handleFilterChange = (newFilter) => {
    setFilter(newFilter);
  };

  // Get progress for a specific project
  const getProjectProgress = (projectId) => {
    return projectProgress[projectId] || 0;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="flex h-64 items-center justify-center pt-24">
          <div className="flex items-center gap-2">
            <svg className="animate-spin h-8 w-8 text-orange-500" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            <span className="text-lg text-gray-600">Loading your projects...</span>
          </div>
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
            onClick={() => navigate('/login')}
            className="px-6 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors"
          >
            Go to Login
          </button>
        </div>
        <Footer />
      </div>
    );
  }

  const user = JSON.parse(localStorage.getItem('user')) || {};

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="p-8 pt-24 max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold text-[#002333] mb-2">
              Welcome, {user.name || 'Client'}!
            </h1>
            <p className="text-gray-600">Here's an overview of your construction projects.</p>
          </div>
          <div className="text-sm text-gray-500">
            {projects.length} project{projects.length !== 1 ? 's' : ''} total
          </div>
        </div>

        <div className="mb-8 flex gap-4">
          {['All', 'Ongoing', 'Completed'].map((filterOption) => (
            <button
              key={filterOption}
              onClick={() => handleFilterChange(filterOption)}
              className={`px-6 py-2 rounded-full font-medium transition-all duration-300 ${
                filter === filterOption
                  ? 'bg-orange-500 text-white shadow-lg'
                  : 'bg-white text-gray-700 border border-gray-300 hover:bg-orange-50 hover:text-orange-500'
              }`}
            >
              {filterOption}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-white rounded-lg border border-gray-200">
              <p className="text-gray-500 text-lg mb-2">No projects found</p>
              <p className="text-gray-400 text-sm">
                {filter === 'All' ? 'You have no projects yet.' : `No ${filter.toLowerCase()} projects.`}
              </p>
            </div>
          ) : (
            filteredProjects.map((project) => {
              const progress = getProjectProgress(project._id);
              
              return (
                <div
                  key={project._id}
                  className="bg-white rounded-xl shadow-md overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer border border-gray-200"
                  onClick={() => navigate(`/clientdashboard/projects/${project._id}`)}
                >
                  <div className="relative w-full h-48">
                    <img
                      src={project.imageUrl || DEFAULT_PROJECT_IMAGE}
                      alt={project.projectName}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.src = DEFAULT_PROJECT_IMAGE;
                        e.target.onerror = null;
                      }}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-20"></div>
                    
                    {/* Unviewed updates badge */}
                    {project.unviewedCount > 0 && (
                      <div className="absolute top-3 right-3 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white text-xs font-bold">{project.unviewedCount}</span>
                      </div>
                    )}
                    
                    {/* Status badge */}
                    <div className="absolute bottom-3 left-3">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        project.status === 'ongoing' 
                          ? 'bg-blue-100 text-blue-800' 
                          : project.status === 'completed'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {project.status?.charAt(0)?.toUpperCase() + project.status?.slice(1) || 'Unknown'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-5">
                    <h2 className="text-xl font-semibold text-[#002333] mb-2 truncate">
                      {project.projectName}
                    </h2>
                    
                    <div className="space-y-2 text-sm text-gray-600 mb-4">
                      <p><strong>Location:</strong> {project.location}</p>
                      <p><strong>Type:</strong> {project.typeOfConstruction}</p>
                      <p><strong>Area:</strong> {project.totalLandArea}</p>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Start: {new Date(project.startingDate).toLocaleDateString()}</span>
                        <span>Deadline: {new Date(project.deadline).toLocaleDateString()}</span>
                      </div>
                    </div>

                    {/* Progress Section */}
                   

                    <button className="w-full bg-orange-500 text-white py-2 rounded-lg hover:bg-orange-600 transition-colors font-medium">
                      View Details
                    </button>
                    
                    {project.unviewedCount > 0 && (
                      <p className="text-xs text-red-500 mt-2 text-center">
                        {project.unviewedCount} new update{project.unviewedCount !== 1 ? 's' : ''}
                      </p>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ClientDashboard;