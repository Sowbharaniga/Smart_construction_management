import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Calendar, TrendingUp, AlertCircle, CheckCircle, Clock, Download, RefreshCw } from 'lucide-react';
import axios from 'axios';
import Sidebar from './Sidebar';
import { URL } from '../../../url';

const ProjectDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [project, setProject] = useState(null);
  const [divisionProgress, setDivisionProgress] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [laborCost, setLaborCost] = useState(0);
  const [materialCost, setMaterialCost] = useState(0);
  const [projectImage, setProjectImage] = useState('');
  const [activeChart, setActiveChart] = useState('bar');
  const [timeRemaining, setTimeRemaining] = useState('');
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [lastRefreshed, setLastRefreshed] = useState(null);

  // UPDATED: Function to check if all divisions are 100% complete and update project status
  // UPDATED: Function to check if all divisions are 100% complete and update project status
// SIMPLIFIED: Function to check if all divisions are 100% complete and update project status
const checkAndUpdateProjectCompletion = async (projectData, divisions, token) => {
  try {
    // Check if all divisions are 100% complete
    const allDivisionsComplete = divisions.length > 0 && divisions.every(division => division.progress === 100);
    
    console.log('🔍 Checking project completion:', {
      allDivisionsComplete,
      currentStatus: projectData.status,
      divisionsCount: divisions.length
    });
    
    // If project is already completed or not all divisions are complete, do nothing
    if (projectData.status === 'completed' || !allDivisionsComplete) {
      return false;
    }
    
    console.log('🎉 All divisions are 100% complete! Updating project status to completed...');
    
    // Use a simple flag to prevent multiple attempts during the same session
    const completionKey = `project_${id}_completion_attempted`;
    if (localStorage.getItem(completionKey)) {
      console.log('⏳ Completion update already attempted in this session');
      return false;
    }
    
    // Mark that we're attempting to update
    localStorage.setItem(completionKey, 'true');
    
    try {
      // Try the main status endpoint
      const response = await axios.patch(
        `${URL}/projects/${id}/status`,
        { status: 'completed' },
        { 
          headers: { 
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}` 
          } 
        }
      );

      if (response.data) {
        console.log('✅ Project status updated to completed:', response.data);
        
        // Update local state immediately
        setProject(prev => prev ? { ...prev, status: 'completed' } : null);
        
        // Show success message
        setTimeout(() => {
          alert('🎉 Project completed! All divisions have reached 100% progress. Status updated automatically.');
        }, 1000);
        
        return true;
      }
    } catch (error) {
      console.error('❌ Error updating project status:', error.response?.data || error.message);
      
      // Remove the flag so we can try again
      localStorage.removeItem(completionKey);
      
      // Show error message
      setTimeout(() => {
        alert('⚠️ Project is complete but status update failed. Please update status manually in project management.');
      }, 1000);
    }
    
  } catch (error) {
    console.error('❌ Error in completion check:', error);
    // Remove the flag on error
    localStorage.removeItem(`project_${id}_completion_attempted`);
  }
  return false;
};

  // Enhanced progress API calls
 // Enhanced progress API calls
// Enhanced progress API calls
const fetchRealProgressData = async (projectData, token) => {
  try {
    // If project is already completed, return 100% progress for all divisions
    if (projectData.status === 'completed') {
      console.log('📊 Project already completed, returning 100% progress');
      const divisions = projectData.divisions || ['Foundation', 'Structure', 'Finishing', 'Electrical', 'Plumbing'];
      return divisions.map((division, index) => ({
        name: division,
        progress: 100,
        color: getDivisionColor(index),
        lastUpdated: new Date().toISOString()
      }));
    }

    // Try to fetch actual progress data
    const progressResponse = await axios.get(`${URL}/progress/project/${id}`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    
    console.log('📊 Progress API response received');
    
    // Check for progressRecords
    if (progressResponse.data && Array.isArray(progressResponse.data.progressRecords)) {
      const records = progressResponse.data.progressRecords;
      
      console.log('📊 Found progress records:', records.length);
      
      // If no records, return 0% progress
      if (records.length === 0) {
        const divisions = projectData.divisions || ['Foundation', 'Structure', 'Finishing', 'Electrical', 'Plumbing'];
        return divisions.map((division, index) => ({
          name: division,
          progress: 0,
          color: getDivisionColor(index),
          lastUpdated: null
        }));
      }
      
      // Calculate current progress for each division
      const divisionProgressMap = {};
      
      records.forEach(record => {
        const division = record.division;
        const progressValue = parseInt(record.progress);
        const recordDate = new Date(record.date);
        
        // Keep only the latest record for each division
        if (!divisionProgressMap[division] || recordDate > new Date(divisionProgressMap[division].date)) {
          divisionProgressMap[division] = {
            progress: progressValue,
            date: record.date
          };
        }
      });
      
      // Convert to array format
      const divisions = projectData.divisions || ['Foundation', 'Structure', 'Finishing', 'Electrical', 'Plumbing'];
      const progressData = divisions.map((division, index) => {
        const currentProgress = divisionProgressMap[division]?.progress || 0;
        
        return {
          name: division,
          progress: currentProgress,
          color: getDivisionColor(index),
          lastUpdated: divisionProgressMap[division]?.date || null
        };
      });

      // Check if project should be marked as completed
      // This will only run if project is not already completed
      await checkAndUpdateProjectCompletion(projectData, progressData, token);
      
      return progressData;
    }
  } catch (error) {
    console.log('Progress API not available:', error.message);
  }

  // Fallback: Return divisions with 0% progress
  const divisions = projectData.divisions || ['Foundation', 'Structure', 'Finishing', 'Electrical', 'Plumbing'];
  
  return divisions.map((division, index) => ({
    name: division,
    progress: 0,
    color: getDivisionColor(index)
  }));
};

  const getDivisionColor = (index) => {
    const colors = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#84CC16', '#F97316'];
    return colors[index % colors.length];
  };

  const calculateTimeRemaining = (deadline) => {
    if (!deadline) return 'No deadline set';
    
    const deadlineDate = new Date(deadline);
    const today = new Date();
    const diffTime = deadlineDate - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays > 0) {
      return `${diffDays} days remaining`;
    } else if (diffDays === 0) {
      return 'Due today';
    } else {
      return `${Math.abs(diffDays)} days overdue`;
    }
  };

  const getProgressStatus = (progress, projectStatus) => {
    // NEW: If project is completed, always show completed status
    if (projectStatus === 'completed') {
      return { color: 'bg-green-500', icon: CheckCircle, text: 'Project Completed', status: 'Completed' };
    }
    
    if (progress >= 90) return { color: 'bg-green-500', icon: CheckCircle, text: 'Almost Complete', status: 'Excellent' };
    if (progress >= 70) return { color: 'bg-blue-500', icon: TrendingUp, text: 'Good Progress', status: 'Good' };
    if (progress >= 50) return { color: 'bg-yellow-500', icon: Clock, text: 'In Progress', status: 'Average' };
    if (progress >= 30) return { color: 'bg-orange-500', icon: AlertCircle, text: 'Needs Attention', status: 'Slow' };
    return { color: 'bg-red-500', icon: AlertCircle, text: 'Critical', status: 'Critical' };
  };

  // Refresh data function
  const refreshData = () => {
    console.log('🔄 Manual refresh triggered');
    setRefreshTrigger(prev => prev + 1);
    setLastRefreshed(new Date());
  };

  // Auto-refresh effect
  // useEffect(() => {
  //   const interval = setInterval(() => {
  //     console.log('🔄 Auto-refreshing project data...');
  //     setRefreshTrigger(prev => prev + 1);
  //   }, 30000);

  //   return () => clearInterval(interval);
  // }, [id]);

  // // NEW: Refresh project data when status might have changed
  // useEffect(() => {
  //   if (project && project.status === 'completed') {
  //     console.log('🔄 Project marked as completed, refreshing data...');
  //     // Refresh the project data to get the updated status
  //     setTimeout(() => {
  //       setRefreshTrigger(prev => prev + 1);
  //     }, 2000);
  //   }
  // }, [project?.status]);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        console.log('Fetching project details for ID:', id);
        
        const token = localStorage.getItem('token');
        if (!token) {
          setError('No authentication token found. Please login again.');
          setLoading(false);
          return;
        }

        const response = await axios.get(`${URL}/projects/${id}`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        console.log('Full API response:', response);
        console.log('Response data:', response.data);

        // Handle different response structures
        let projectData;
        if (response.data.project) {
          projectData = response.data.project;
        } else if (response.data.data) {
          projectData = response.data.data;
        } else if (response.data._id) {
          projectData = response.data;
        } else {
          projectData = response.data;
        }

        console.log('Processed project data:', projectData);

        if (!projectData) {
          throw new Error('No project data received from server');
        }

        setProject(projectData);

        // Calculate time remaining
        if (projectData.deadline) {
          setTimeRemaining(calculateTimeRemaining(projectData.deadline));
        }

        // Fetch project image
        await fetchProjectImage(projectData, token);

        // Fetch real progress data
        const realProgressData = await fetchRealProgressData(projectData, token);
        setDivisionProgress(realProgressData);

        // Fetch actual labor and material costs
        await fetchLaborCosts(token);
        await fetchMaterialCosts(token);

        // Update last refreshed time
        setLastRefreshed(new Date());

      } catch (error) {
        console.error('Error fetching project details:', error);
        console.error('Error response:', error.response);
        
        if (error.response?.status === 404) {
          setError('Project not found. The requested project does not exist.');
        } else if (error.response?.status === 401) {
          setError('Authentication failed. Please login again.');
          localStorage.removeItem('token');
        } else if (error.response?.status === 403) {
          setError('You do not have permission to view this project.');
        } else if (error.code === 'NETWORK_ERROR') {
          setError('Network error. Please check your connection and try again.');
        } else {
          setError('Failed to load project details: ' + (error.response?.data?.message || error.message));
        }
      } finally {
        setLoading(false);
      }
    };

    const fetchProjectImage = async (projectData, token) => {
      try {
        const imageSources = [
          projectData.imageUrl,
          projectData.image,
          projectData.photo,
          projectData.projectImage,
          projectData.coverImage
        ];

        const validImage = imageSources.find(src => 
          src && typeof src === 'string' && src.trim() !== ''
        );

        if (validImage) {
          if (validImage.startsWith('/')) {
            setProjectImage(`${URL}${validImage}`);
          } else if (validImage.startsWith('http')) {
            setProjectImage(validImage);
          } else {
            setProjectImage(`${URL}/uploads/${validImage}`);
          }
          console.log('Project image found:', validImage);
        } else {
          setProjectImage('https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80');
        }
      } catch (imageError) {
        console.warn('Error processing project image:', imageError);
        setProjectImage('https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80');
      }
    };

    const fetchLaborCosts = async (token) => {
      try {
        const savedLaborRecords = localStorage.getItem(`laborRecords_${id}`);
        if (savedLaborRecords) {
          try {
            const laborRecords = JSON.parse(savedLaborRecords);
            const totalLabor = laborRecords.reduce((sum, record) => sum + (record.totalWage || 0), 0);
            setLaborCost(totalLabor);
            return;
          } catch (error) {
            console.log('Error parsing localStorage labor data:', error);
          }
        }

        const laborResponse = await axios.get(`${URL}/labor/project/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (laborResponse.data) {
          if (typeof laborResponse.data.totalLaborCost === 'number') {
            setLaborCost(laborResponse.data.totalLaborCost);
          } else if (Array.isArray(laborResponse.data.laborRecords)) {
            const totalLabor = laborResponse.data.laborRecords.reduce((sum, record) => sum + (record.totalWage || 0), 0);
            setLaborCost(totalLabor);
          } else if (Array.isArray(laborResponse.data)) {
            const totalLabor = laborResponse.data.reduce((sum, record) => sum + (record.totalCost || record.totalWage || 0), 0);
            setLaborCost(totalLabor);
          }
        }
      } catch (laborError) {
        console.warn('Labor endpoint error:', laborError.message);
      }
    };

    const fetchMaterialCosts = async (token) => {
      try {
        const savedPurchaseEntries = localStorage.getItem(`purchaseEntries_${id}`);
        if (savedPurchaseEntries) {
          try {
            const purchaseEntries = JSON.parse(savedPurchaseEntries);
            const totalMaterial = purchaseEntries.reduce((sum, entry) => sum + (entry.totalCost || 0), 0);
            setMaterialCost(totalMaterial);
            return;
          } catch (error) {
            console.log('Error parsing localStorage material data:', error);
          }
        }

        const materialResponse = await axios.get(`${URL}/materials/project/${id}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        
        if (materialResponse.data && Array.isArray(materialResponse.data)) {
          const totalMaterial = materialResponse.data.reduce((sum, record) => sum + (record.totalCost || 0), 0);
          setMaterialCost(totalMaterial);
        }
      } catch (materialError) {
        console.warn('Material endpoint not available, using demo material data:', materialError.message);
        setMaterialCost(15000000);
      }
    };

    if (id) {
      fetchProjectDetails();
    } else {
      setError('No project ID provided');
      setLoading(false);
    }
  }, [id, refreshTrigger]);

  // Demo project data for testing
  const demoProject = {
    _id: id || 'demo-1',
    name: 'Residential Building Project',
    projectName: 'Residential Building Project',
    description: 'Construction of a 3-story residential building',
    location: 'Mumbai, Maharashtra',
    startDate: '2024-01-15',
    startingDate: '2024-01-15',
    deadline: '2024-12-31',
    status: 'ongoing',
    projectType: 'Residential',
    typeOfConstruction: 'Residential Building',
    totalLandArea: '2500 sq ft',
    cost: 25000000,
    projectCost: 25000000,
    totalLaborCost: 5000000,
    totalMaterialCost: 15000000,
    grandProjectCost: 25000000,
    divisions: ['Foundation', 'Structure', 'Finishing', 'Electrical', 'Plumbing'],
    user: {
      name: 'Rajesh Kumar',
      email: 'rajesh@example.com',
      phone: '+91 9876543210'
    },
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80'
  };

  // Use demo data if API fails
  useEffect(() => {
    if (error && !project) {
      console.log('Using demo project data');
      setProject(demoProject);
      setProjectImage(demoProject.imageUrl);
      setTimeRemaining(calculateTimeRemaining(demoProject.deadline));
      
      const demoDivisionProgress = demoProject.divisions.map((division, index) => ({
        name: division,
        progress: Math.floor(Math.random() * 100),
        color: getDivisionColor(index)
      }));
      setDivisionProgress(demoDivisionProgress);
      setError(null);
    }
  }, [error, project]);

  // Calculate total progress
  const totalProgress = divisionProgress.length > 0
    ? Math.round(
        divisionProgress.reduce((acc, curr) => acc + curr.progress, 0) / divisionProgress.length
      )
    : 0;

  // Calculate total cost (labor + material)
  const totalCost = laborCost + materialCost;

  // NEW: Use project status in progress calculation
  const status = getProgressStatus(totalProgress, project?.status);
  const StatusIcon = status.icon;

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount) return '₹0';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  // Safe value getter with fallbacks
  const getValue = (obj, ...keys) => {
    for (const key of keys) {
      if (obj && obj[key] !== undefined && obj[key] !== null && obj[key] !== '') {
        return obj[key];
      }
    }
    return 'N/A';
  };

  // Get the final image URL to display
  const getDisplayImage = () => {
    if (projectImage) {
      return projectImage;
    }
    return 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
  };

  const handleExportProgress = () => {
    const progressData = {
      project: displayProject.name || displayProject.projectName,
      overallProgress: totalProgress,
      divisionProgress: divisionProgress,
      exportDate: new Date().toISOString()
    };
    
    const dataStr = JSON.stringify(progressData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `progress-report-${id}-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  // Debug: Log the current division progress data
  useEffect(() => {
    console.log('🎯 Current divisionProgress state:', divisionProgress);
    console.log('🎯 Divisions with progress > 0:', divisionProgress.filter(div => div.progress > 0));
    
    // NEW: Log completion status
    const allComplete = divisionProgress.length > 0 && divisionProgress.every(div => div.progress === 100);
    console.log('🎯 All divisions complete?', allComplete);
    console.log('🎯 Current project status:', project?.status);
  }, [divisionProgress, project]);

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 p-8 flex items-center justify-center">
          <div className="text-center">
            <div className="text-lg text-gray-600 mb-4">Loading project details...</div>
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error && !project) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 p-8 flex items-center justify-center">
          <div className="text-center max-w-md">
            <div className="text-xl font-semibold text-red-600 mb-4">Error Loading Project</div>
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <p className="text-red-700">{error}</p>
            </div>
            <div className="flex flex-col gap-3">
              <button
                onClick={() => window.location.reload()}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
              <button
                onClick={() => navigate('/admin/projectsection')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Back to Projects
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const displayProject = project || demoProject;

  // Get divisions with actual progress for pie chart
  const divisionsWithProgress = divisionProgress.filter(division => division.progress > 0);

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeItem="projects" />
      <div className="flex-1 overflow-auto">
        <div className="p-6">
          {/* Header with demo indicator - UPDATED WITH REFRESH BUTTON */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">Project Details</h1>
                <p className="text-gray-600">Detailed information about the construction project</p>
                {/* NEW: Project completion badge */}
                {displayProject.status === 'completed' && (
                  <div className="mt-2 inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                    <CheckCircle className="w-4 h-4 mr-1" />
                    Project Completed
                  </div>
                )}
                {/* Last refreshed indicator */}
                {lastRefreshed && (
                  <p className="text-sm text-gray-500 mt-1">
                    Last updated: {lastRefreshed.toLocaleTimeString()}
                  </p>
                )}
              </div>
              <div className="flex items-center gap-4">
                {!project && (
                  <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-sm font-medium">
                    Demo Data
                  </span>
                )}
                {/* NEW: Refresh button */}
                <button
                  onClick={refreshData}
                  className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh Progress
                </button>
                {/* <button
                  onClick={handleExportProgress}
                  className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
                >
                  <Download className="w-4 h-4" />
                  Export Progress
                </button> */}
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col lg:flex-row gap-6 mb-8">
              {/* Project Image */}
              <div className="w-full lg:w-64 h-64 rounded-lg overflow-hidden bg-gray-200 flex items-center justify-center">
                <img
                  src={getDisplayImage()}
                  alt={getValue(displayProject, 'name', 'projectName')}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80';
                  }}
                />
              </div>

              {/* Project Information */}
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <h1 className="text-2xl font-bold text-gray-800">
                    {getValue(displayProject, 'name', 'projectName')}
                  </h1>
                  <div className="flex items-center gap-2">
                    <StatusIcon className={`w-5 h-5 ${status.color.replace('bg-', 'text-')}`} />
                    <span className="text-sm font-medium text-gray-700">{status.status}</span>
                  </div>
                </div>

                {/* Project Status Bar */}
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-gray-700">Overall Progress</span>
                      <span className="text-sm text-gray-500">•</span>
                      <div className="flex items-center gap-1 text-sm text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>{timeRemaining}</span>
                      </div>
                    </div>
                    <span className="text-lg font-bold text-gray-900">{totalProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className={`h-3 rounded-full transition-all duration-500 ${status.color}`}
                      style={{ width: `${totalProgress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Client Information */}
                <div className="mb-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-3">Client Information</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-600 text-sm">Name:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject.user || displayProject.clientId, 'name')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Email:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject.user || displayProject.clientId, 'email')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Phone:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject.user || displayProject.clientId, 'phone')}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Project Details */}
                <div>
                  <h2 className="text-lg font-semibold text-gray-800 mb-3">Project Details</h2>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-gray-600 text-sm">Start Date:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject, 'startDate', 'startingDate') 
                          ? new Date(getValue(displayProject, 'startDate', 'startingDate')).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Status:</p>
                      <p className="font-semibold text-gray-800 capitalize">
                        <span className={`px-2 py-1 rounded text-xs ${
                          displayProject.status === 'completed' 
                            ? 'bg-green-100 text-green-800' 
                            : displayProject.status === 'ongoing'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {getValue(displayProject, 'status')}
                          {displayProject.status === 'completed' && ' 🎉'}
                        </span>
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Deadline:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject, 'deadline') 
                          ? new Date(getValue(displayProject, 'deadline')).toLocaleDateString()
                          : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Location:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject, 'location')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Construction Type:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject, 'projectType', 'typeOfConstruction')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Total Area:</p>
                      <p className="font-semibold text-gray-800">
                        {getValue(displayProject, 'totalLandArea')}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-600 text-sm">Project Cost:</p>
                      <p className="font-semibold text-gray-800">
                        {formatCurrency(getValue(displayProject, 'cost', 'projectCost'))}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Divisions */}
                {displayProject.divisions && displayProject.divisions.length > 0 && (
                  <div className="mt-4">
                    <p className="text-gray-600 text-sm mb-2">Divisions:</p>
                    <div className="flex flex-wrap gap-2">
                      {displayProject.divisions.map((division, index) => {
                        const divisionProgressData = divisionProgress.find(d => d.name === division);
                        const isComplete = divisionProgressData?.progress === 100;
                        
                        return (
                          <span
                            key={index}
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              isComplete 
                                ? 'bg-green-100 text-green-800 border border-green-200' 
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {division} {isComplete && '✓'}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Enhanced Progress Visualization */}
            {divisionProgress.length > 0 && (
              <div className="mb-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-4">
                  <h2 className="text-lg font-semibold text-gray-800">Division Progress Analysis</h2>
                  <div className="flex gap-2 mt-2 lg:mt-0">
                    <button
                      onClick={() => setActiveChart('bar')}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        activeChart === 'bar'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Bar Chart
                    </button>
                    <button
                      onClick={() => setActiveChart('pie')}
                      className={`px-3 py-1 rounded text-sm transition-colors ${
                        activeChart === 'pie'
                          ? 'bg-blue-600 text-white'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      Pie Chart
                    </button>
                  </div>
                </div>
                
                <div className="h-80">
                  {activeChart === 'bar' ? (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={divisionProgress}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis 
                          dataKey="name" 
                          stroke="#6b7280"
                          fontSize={12}
                        />
                        <YAxis 
                          domain={[0, 100]} 
                          stroke="#6b7280"
                          fontSize={12}
                        />
                        <Tooltip 
                          formatter={(value) => [`${value}%`, 'Progress']}
                          labelStyle={{ color: '#374151' }}
                        />
                        <Bar 
                          dataKey="progress" 
                          name="Progress"
                          radius={[4, 4, 0, 0]}
                        >
                          {divisionProgress.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    // Check if there's any progress data to show in pie chart
                    divisionsWithProgress.length > 0 ? (
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={divisionsWithProgress}
                            cx="50%"
                            cy="50%"
                            labelLine={false}
                            label={({ name, progress }) => `${name}: ${progress}%`}
                            outerRadius={100}
                            fill="#8884d8"
                            dataKey="progress"
                          >
                            {divisionsWithProgress.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip formatter={(value) => [`${value}%`, 'Progress']} />
                        </PieChart>
                      </ResponsiveContainer>
                    ) : (
                      // Show message when no progress data available for pie chart
                      <div className="flex items-center justify-center h-full bg-gray-50 rounded-lg">
                        <div className="text-center">
                          <div className="text-gray-400 text-6xl mb-4">📊</div>
                          <h3 className="text-lg font-medium text-gray-600 mb-2">No Progress Data Yet</h3>
                          <p className="text-gray-500 text-sm">Start updating progress to see the pie chart visualization</p>
                          <button
                            onClick={() => navigate(`/admin/projectsection/details/${id}/update-progress`)}
                            className="mt-4 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-sm"
                          >
                            Update Progress
                          </button>
                        </div>
                      </div>
                    )
                  )}
                </div>

                {/* Progress Details Table */}
                <div className="mt-6">
                  <h3 className="text-md font-semibold text-gray-800 mb-3">Detailed Progress Breakdown</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {divisionProgress.map((division, index) => (
                      <div key={index} className={`rounded-lg p-4 border ${
                        division.progress === 100 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-gray-50 border-gray-200'
                      }`}>
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="font-medium text-gray-800">{division.name}</h4>
                          <div className="flex items-center gap-2">
                            {division.progress === 100 && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                            <div 
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: division.color }}
                            ></div>
                          </div>
                        </div>
                        <div className="flex items-end justify-between">
                          <div>
                            <p className={`text-2xl font-bold ${
                              division.progress === 100 ? 'text-green-700' : 'text-gray-900'
                            }`}>
                              {division.progress}%
                            </p>
                            <p className={`text-sm ${
                              division.progress === 100 ? 'text-green-600' : 'text-gray-500'
                            }`}>
                              {division.progress === 100 ? 'Completed ✓' : 'Completed'}
                            </p>
                          </div>
                          <div className="w-16 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full transition-all duration-500 ${
                                division.progress === 100 ? 'bg-green-500' : ''
                              }`}
                              style={{ 
                                width: `${division.progress}%`,
                                backgroundColor: division.progress === 100 ? '#10B981' : division.color
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Financial Summary */}
            {/* <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
                  <p className="text-sm text-blue-600 mb-1">Labor Cost</p>
                  <p className="text-lg font-semibold text-blue-800">
                    {formatCurrency(laborCost)}
                  </p>
                </div>
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg text-center">
                  <p className="text-sm text-blue-600 mb-1">Material Cost</p>
                  <p className="text-lg font-semibold text-blue-800">
                    {formatCurrency(materialCost)}
                  </p>
                </div>
                <div className="p-4 bg-blue-100 border border-blue-300 rounded-lg text-center">
                  <p className="text-sm text-blue-700 mb-1">Total Cost</p>
                  <p className="text-lg font-semibold text-blue-900">
                    {formatCurrency(totalCost)}
                  </p>
                </div>
              </div>
            </div> */}

            {/* Action Buttons */}
            <div className="flex flex-wrap justify-end gap-3 mt-8 pt-6 border-t border-gray-200">
              <button
                onClick={() => navigate('/admin/projectsection')}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Back to Projects
              </button>
              {/* NEW: Hide update progress button if project is completed */}
              {displayProject.status !== 'completed' && (
                <button
                  onClick={() => navigate(`/admin/projectsection/details/${id}/update-progress`)}
                  className="px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  Update Progress
                </button>
              )}
              <button
                onClick={() => navigate(`/admin/projectsection/details/${id}/labor-management`)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Labor Management
              </button>
              <button
                onClick={() => navigate(`/admin/projectsection/details/${id}/material-track`)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                Material Tracking
              </button>
              
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetails;