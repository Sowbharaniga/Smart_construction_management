import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Eye, RefreshCw } from 'lucide-react';
import axios from 'axios';
import { URL } from '../../../url';
import Sidebar from './Sidebar';
import NewProjectForm from './NewProjectForm';
import { useNavigate } from 'react-router-dom';

const AdminProjectManagement = () => {
  const [projects, setProjects] = useState([]);
  const [filteredProjects, setFilteredProjects] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [showProjectForm, setShowProjectForm] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  // Check admin role
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.role !== 'Admin') {
      navigate('/');
      return;
    }
  }, [navigate]);

  // Fetch projects
  useEffect(() => {
    fetchProjects();
  }, []);

  // Filter projects based on search
  useEffect(() => {
    const filtered = projects.filter(project =>
      project.projectName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.typeOfConstruction?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      project.clientId?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredProjects(filtered);
  }, [searchTerm, projects]);

  const fetchProjects = async () => {
    try {
      setLoading(true);
      setError('');
      const token = localStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required. Please login again.');
        navigate('/login');
        return;
      }

      console.log('Fetching projects with URL:', URL + '/projects');
      const response = await axios.get(URL + '/projects', {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      
      console.log('Projects response:', response.data);
      
      if (Array.isArray(response.data)) {
        setProjects(response.data);
        setError('');
      } else {
        console.error('Invalid response format:', response.data);
        setError('Invalid data received from server');
      }
    } catch (error) {
      console.error('Error fetching projects:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status
      });
      
      if (error.response?.status === 401) {
        setError('Session expired. Please login again.');
        localStorage.removeItem('token');
        navigate('/login');
      } else if (error.response?.status === 403) {
        setError('Access denied. Admin privileges required.');
      } else if (error.code === 'ECONNREFUSED') {
        setError('Unable to connect to server. Please make sure the backend is running.');
      } else {
        setError(error.response?.data?.message || 'Failed to load projects');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProject = async (projectData) => {
    try {
      const token = localStorage.getItem('token');
      const formData = new FormData();

      // Append all text fields
      formData.append('projectName', projectData.projectName);
      formData.append('location', projectData.location);
      formData.append('cost', projectData.cost);
      formData.append('startingDate', projectData.startingDate);
      formData.append('deadline', projectData.deadline);
      formData.append('totalLandArea', projectData.totalLandArea);
      formData.append('typeOfConstruction', projectData.typeOfConstruction);
      formData.append('email', projectData.email);
      formData.append('divisions', JSON.stringify(projectData.divisions));

      let response;
      if (editingProject) {
        // Update existing project
        response = await axios.patch(
          URL + `/projects/${editingProject}`,
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${token}`
            }
          }
        );
        setSuccess('Project updated successfully!');
      } else {
        // Create new project
        response = await axios.post(
          URL + '/projects',
          formData,
          {
            headers: {
              'Content-Type': 'multipart/form-data',
              Authorization: `Bearer ${token}`
            }
          }
        );
        setSuccess('Project created successfully!');
      }

      if (response.status === 200 || response.status === 201) {
        await fetchProjects(); // Refresh the list
        setShowProjectForm(false);
        setEditingProject(null);
        
        // Clear success message after 3 seconds
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (error) {
      console.error('Error saving project:', error);
      const errorMessage = error.response?.data?.message || 
        (Array.isArray(error.response?.data?.errors) ? error.response.data.errors.join(', ') : null) || 
        error.response?.data?.error || 
        'Failed to save project';
      setError(errorMessage);
      throw error;
    }
  };

  const handleEditProject = (projectId) => {
    setEditingProject(projectId);
    setShowProjectForm(true);
  };

  const handleDeleteProject = async (projectId) => {
    if (!confirm('Are you sure you want to delete this project? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      await axios.delete(URL + `/projects/${projectId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      await fetchProjects(); // Refresh the list
      setSuccess('Project deleted successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (error) {
      console.error('Error deleting project:', error);
      setError('Failed to delete project: ' + (error.response?.data?.message || error.message));
    }
  };

  const handleViewDetails = (projectId) => {
    navigate(`/admin/projectsection/details/${projectId}`);
  };

  const handleCloseForm = () => {
    setShowProjectForm(false);
    setEditingProject(null);
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      ongoing: { color: 'bg-blue-100 text-blue-800', label: 'Ongoing' },
      completed: { color: 'bg-green-100 text-green-800', label: 'Completed' },
      pending: { color: 'bg-yellow-100 text-yellow-800', label: 'Pending' }
    };
    
    const config = statusConfig[status] || statusConfig.pending;
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${config.color}`}>
        {config.label}
      </span>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN');
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar activeItem="projects" />
        <div className="flex-1 p-6">
          <div className="flex items-center justify-center h-64">
            <div className="flex items-center gap-2">
              <RefreshCw className="animate-spin h-6 w-6 text-blue-600" />
              <div className="text-lg text-gray-600">Loading projects...</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar activeItem="projects" />
      
      <div className="flex-1 p-6 overflow-auto">
        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">Project Management</h1>
          <p className="text-gray-600">Manage all construction projects and their details</p>
        </div>

        {/* Success Message */}
        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">✓</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-green-700 text-sm font-medium">{success}</p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={() => setSuccess('')}
                  className="text-green-700 hover:text-green-600"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-sm">!</span>
                </div>
              </div>
              <div className="ml-3">
                <p className="text-red-700 text-sm font-medium">{error}</p>
              </div>
              <div className="ml-auto">
                <button
                  onClick={() => setError('')}
                  className="text-red-700 hover:text-red-600"
                >
                  ×
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search projects by name, location, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={fetchProjects}
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              Refresh
            </button>
            <button
              onClick={() => setShowProjectForm(true)}
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Project
            </button>
          </div>
        </div>

        {/* Projects Grid */}
        {filteredProjects.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg border border-gray-200">
            <div className="text-gray-400 mb-4 text-lg">No projects found</div>
            {searchTerm ? (
              <p className="text-gray-600">Try adjusting your search terms</p>
            ) : (
              <button
                onClick={() => setShowProjectForm(true)}
                className="text-blue-600 hover:text-blue-700 font-medium"
              >
                Create your first project
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredProjects.map((project) => (
              <div key={project._id} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  {/* Project Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <h3 className="text-lg font-semibold text-gray-800">
                        {project.projectName}
                      </h3>
                      {getStatusBadge(project.status)}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Location:</span> {project.location}
                      </div>
                      <div>
                        <span className="font-medium">Type:</span> {project.typeOfConstruction}
                      </div>
                      <div>
                        <span className="font-medium">Budget:</span> {formatCurrency(project.cost)}
                      </div>
                      <div>
                        <span className="font-medium">Start Date:</span> {formatDate(project.startingDate)}
                      </div>
                      <div>
                        <span className="font-medium">Deadline:</span> {formatDate(project.deadline)}
                      </div>
                      <div>
                        <span className="font-medium">Client:</span> {project.clientId?.name || 'N/A'}
                      </div>
                    </div>

                    {/* Divisions */}
                    {project.divisions && project.divisions.length > 0 && (
                      <div className="mt-3">
                        <span className="text-sm font-medium text-gray-700">Divisions: </span>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {project.divisions.map((division, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs"
                            >
                              {division}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleViewDetails(project._id)}
                      className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleEditProject(project._id)}
                      className="p-2 text-gray-400 hover:text-green-600 transition-colors"
                      title="Edit Project"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteProject(project._id)}
                      className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                      title="Delete Project"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Project Form Modal */}
        {showProjectForm && (
          <NewProjectForm
            onClose={handleCloseForm}
            onSave={handleSaveProject}
            editProjectId={editingProject}
          />
        )}
      </div>
    </div>
  );
};

export default AdminProjectManagement;