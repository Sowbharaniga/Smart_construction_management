import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import axios from 'axios';
import { URL } from '../../../url';

const NewProjectForm = ({ onClose, onSave, editProjectId }) => {
  const [formData, setFormData] = useState({
    projectName: '',
    location: '',
    cost: '',
    startingDate: '',
    deadline: '',
    totalLandArea: '',
    typeOfConstruction: '',
    email: '',
    divisions: {
      comfortRoom: false,
      floor: false,
      layout: false,
      road: false,
      roof: false,
      sample: false,
      windows: false,
    },
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProjectDetails = async () => {
      if (editProjectId) {
        setLoading(true);
        try {
          const token = localStorage.getItem('token');
          const response = await axios.get(`${URL}/projects/${editProjectId}`, {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          
          const project = response.data.project || response.data;

          setFormData({
            projectName: project.projectName || project.name || '',
            location: project.location || '',
            cost: project.cost || project.projectCost || '',
            startingDate: project.startingDate ? new Date(project.startingDate).toISOString().split('T')[0] : '',
            deadline: project.deadline ? new Date(project.deadline).toISOString().split('T')[0] : '',
            totalLandArea: project.totalLandArea || '',
            typeOfConstruction: project.typeOfConstruction || project.projectType || '',
            email: project.user?.email || project.email || '',
            divisions: {
              comfortRoom: project.divisions?.includes('comfortRoom') || false,
              floor: project.divisions?.includes('floor') || false,
              layout: project.divisions?.includes('layout') || false,
              road: project.divisions?.includes('road') || false,
              roof: project.divisions?.includes('roof') || false,
              sample: project.divisions?.includes('sample') || false,
              windows: project.divisions?.includes('windows') || false,
            },
          });
        } catch (error) {
          console.error('Error fetching project details:', error);
          setError('Failed to load project details: ' + (error.response?.data?.message || error.message));
        } finally {
          setLoading(false);
        }
      }
    };
    fetchProjectDetails();
  }, [editProjectId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error when user starts typing
    if (error) setError('');
  };

  const handleCheckboxChange = (e) => {
    const { name, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      divisions: {
        ...prev.divisions,
        [name]: checked
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validation
    if (!formData.projectName.trim()) {
      setError('Project name is required');
      return;
    }
    
    if (!formData.location.trim()) {
      setError('Location is required');
      return;
    }

    if (!formData.email.trim()) {
      setError('Client email is required');
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    // Date validation
    if (!formData.startingDate) {
      setError('Starting date is required');
      return;
    }

    if (!formData.deadline) {
      setError('Deadline is required');
      return;
    }

    const startDate = new Date(formData.startingDate);
    const endDate = new Date(formData.deadline);
    
    if (endDate <= startDate) {
      setError('Deadline must be after starting date');
      return;
    }

    // Cost validation
    if (!formData.cost || parseFloat(formData.cost) <= 0) {
      setError('Cost must be greater than 0');
      return;
    }

    // Land area validation
    if (!formData.totalLandArea.trim()) {
      setError('Total land area is required');
      return;
    }

    // Construction type validation
    if (!formData.typeOfConstruction) {
      setError('Construction type is required');
      return;
    }
    
    // Convert divisions object to array of selected keys
    const selectedDivisions = Object.keys(formData.divisions)
      .filter(key => formData.divisions[key]);
    
    const dataToSend = {
      ...formData,
      divisions: selectedDivisions,
      cost: parseFloat(formData.cost) // Ensure cost is a number
    };
    
    try {
      setSaving(true);
      setError('');
      
      // Check if onSave function is provided
      if (onSave && typeof onSave === 'function') {
        await onSave(dataToSend);
      } else {
        // Fallback: Handle save directly if onSave is not provided
        console.warn('onSave function not provided, handling save directly');
        await handleDirectSave(dataToSend);
      }
    } catch (error) {
      console.error('Error in form submission:', error);
      const serverMsg = error.response?.data?.message || (Array.isArray(error.response?.data?.errors) ? error.response.data.errors.join(', ') : null);
      setError(serverMsg || error.message || 'Failed to save project');
    } finally {
      setSaving(false);
    }
  };

  // Fallback save function if onSave is not provided
  const handleDirectSave = async (data) => {
    const token = localStorage.getItem('token');
    const url = editProjectId ? `${URL}/projects/${editProjectId}` : `${URL}/projects`;
    const method = editProjectId ? 'put' : 'post';

    const response = await axios[method](url, data, {
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.status === 200 || response.status === 201 || response.data?.success) {
      alert(editProjectId ? 'Project updated successfully!' : 'Project created successfully!');
      onClose();
    } else {
      throw new Error(response.data?.message || 'Failed to save project');
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-8">
          <div className="text-center">Loading project details...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {editProjectId ? 'Edit Project' : 'Create New Project'}
          </h2>
          <button 
            onClick={onClose} 
            className="text-gray-500 hover:text-gray-700"
            disabled={saving}
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Form Fields Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Project Name *
              </label>
              <input
                type="text"
                name="projectName"
                value={formData.projectName}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
                placeholder="Enter project name"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Location *
              </label>
              <input
                type="text"
                name="location"
                value={formData.location}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
                placeholder="Enter location"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cost (₹) *
              </label>
              <input
                type="number"
                name="cost"
                value={formData.cost}
                onChange={handleInputChange}
                min="0"
                step="0.01"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Starting Date *
              </label>
              <input
                type="date"
                name="startingDate"
                value={formData.startingDate}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Deadline *
              </label>
              <input
                type="date"
                name="deadline"
                value={formData.deadline}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Total Land Area *
              </label>
              <input
                type="text"
                name="totalLandArea"
                value={formData.totalLandArea}
                onChange={handleInputChange}
                placeholder="e.g., 5000 sq ft"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Construction Type *
              </label>
              <select
                name="typeOfConstruction"
                value={formData.typeOfConstruction}
                onChange={handleInputChange}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
              >
                <option value="">Select Type</option>
                <option value="Residential">Residential</option>
                <option value="Commercial">Commercial</option>
                <option value="Industrial">Industrial</option>
                <option value="Infrastructure">Infrastructure</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Client Email *
              </label>
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="client@example.com"
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
                disabled={saving}
              />
            </div>
          </div>

          {/* Divisions Section */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Project Divisions (Optional)
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {Object.entries({
                comfortRoom: 'Comfort Room',
                floor: 'Floor',
                layout: 'Layout',
                road: 'Road',
                roof: 'Roof',
                sample: 'Sample',
                windows: 'Windows',
              }).map(([key, label]) => (
                <div key={key} className="flex items-center">
                  <input
                    type="checkbox"
                    id={key}
                    name={key}
                    checked={formData.divisions[key] || false}
                    onChange={handleCheckboxChange}
                    className="h-4 w-4 text-blue-600 rounded border-gray-300 focus:ring-blue-500"
                    disabled={saving}
                  />
                  <label htmlFor={key} className="ml-2 text-sm text-gray-700">
                    {label}
                  </label>
                </div>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 transition-colors"
              disabled={saving}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-blue-400 disabled:cursor-not-allowed"
              disabled={saving}
            >
              {saving ? 'Saving...' : (editProjectId ? 'Update Project' : 'Create Project')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NewProjectForm;