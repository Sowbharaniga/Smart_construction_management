import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Save, X, Loader, AlertCircle, Download } from 'lucide-react';
import Sidebar from './Sidebar';

const UpdateProgress = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

  const [progressRecords, setProgressRecords] = useState([]);
  const [project, setProject] = useState(null);
  const [projectDivisions, setProjectDivisions] = useState([]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    division: '',
    progress: '',
    date: new Date().toISOString().split('T')[0],
    description: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [currentDivisionProgress, setCurrentDivisionProgress] = useState({});
  const [exportingPdf, setExportingPdf] = useState(false);

  // Get authentication token
  const getAuthToken = () => {
    return localStorage.getItem('token') || 
           localStorage.getItem('authToken') || 
           sessionStorage.getItem('token');
  };

  // Enhanced fetch function with authentication handling
  const fetchData = async () => {
    try {
      setLoading(true);
      setError('');
      console.log('🔄 Starting data fetch...');
      
      const token = getAuthToken();
      console.log('🔐 Token available:', !!token);

      // Try to fetch project data with auth
      try {
        console.log('📦 Fetching project data...');
        const projectOptions = {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
        };

        // Add authorization header if token exists
        if (token) {
          projectOptions.headers['Authorization'] = `Bearer ${token}`;
        }

        const projectRes = await fetch(`${API_URL}/projects/${id}`, projectOptions);
        
        console.log('📦 Project response status:', projectRes.status);
        
        if (projectRes.ok) {
          const projectData = await projectRes.json();
          console.log('📦 Project data received:', projectData);
          
          const projectInfo = projectData.project || projectData.data || projectData;
          setProject(projectInfo);
          
          // Extract divisions from project data
          const divisions = projectInfo.divisions || projectInfo.division || [];
          console.log('🏗️ Project divisions from API:', divisions);
          setProjectDivisions(divisions);
        } else if (projectRes.status === 401) {
          console.warn('⚠️ Project fetch: 401 Unauthorized - No valid token');
          // Continue without project data, we'll try to get divisions from progress records
        } else {
          console.warn('⚠️ Project fetch failed with status:', projectRes.status);
        }
      } catch (projectError) {
        console.warn('⚠️ Project fetch error:', projectError.message);
      }
      
      // Fetch progress records (this usually doesn't require auth based on your logs)
      console.log('📋 Fetching progress records from:', `${API_URL}/progress/project/${id}`);
      const progressRes = await fetch(`${API_URL}/progress/project/${id}`);
      
      console.log('📋 Progress response status:', progressRes.status);
      
      if (progressRes.ok) {
        const progressData = await progressRes.json();
        console.log('📋 Progress API response:', progressData);
        
        const records = progressData.progressRecords || progressData.data || progressData || [];
        console.log('✅ Setting progress records:', records.length, 'records');
        setProgressRecords(Array.isArray(records) ? records : []);
        
        calculateCurrentProgress(Array.isArray(records) ? records : []);
        
        // If we don't have divisions from project, extract from progress records
        if (projectDivisions.length === 0 && records.length > 0) {
          const divisionsFromRecords = [...new Set(records.map(record => record.division))];
          console.log('🏗️ Extracted divisions from records:', divisionsFromRecords);
          setProjectDivisions(divisionsFromRecords);
        }
      } else {
        console.log('📋 No progress records found yet');
        setProgressRecords([]);
        setCurrentDivisionProgress({});
      }
      
    } catch (err) {
      console.error('❌ Fetch error:', err);
      setError('Failed to load data: ' + err.message);
      setProgressRecords([]);
      setCurrentDivisionProgress({});
    } finally {
      setLoading(false);
    }
  };

  // Calculate current progress for each division
  const calculateCurrentProgress = (records) => {
    const divisionProgress = {};
    
    records.forEach(record => {
      const division = record.division;
      const recordDate = new Date(record.date);
      
      if (!divisionProgress[division] || recordDate > new Date(divisionProgress[division].date)) {
        divisionProgress[division] = {
          progress: record.progress,
          date: record.date,
          recordId: record._id
        };
      }
    });
    
    setCurrentDivisionProgress(divisionProgress);
    console.log('📊 Current division progress:', divisionProgress);
  };

  // Test API endpoints directly
  const testAPIEndpoints = async () => {
    console.log('🧪 Testing API endpoints...');
    
    const token = getAuthToken();
    console.log('🔐 Token:', token ? 'Present' : 'Missing');
    
    // Test projects endpoint
    try {
      const projectTest = await fetch(`${API_URL}/projects/${id}`);
      console.log('📦 Projects endpoint test:', projectTest.status, projectTest.statusText);
    } catch (err) {
      console.error('📦 Projects endpoint error:', err.message);
    }
    
    // Test progress endpoint
    try {
      const progressTest = await fetch(`${API_URL}/progress/project/${id}`);
      console.log('📋 Progress endpoint test:', progressTest.status, progressTest.statusText);
    } catch (err) {
      console.error('📋 Progress endpoint error:', err.message);
    }
  };

  useEffect(() => {
    fetchData();
    // Test endpoints on component mount
    testAPIEndpoints();
  }, [id]);

  // Debug: Log state changes
  useEffect(() => {
    console.log('🔍 State update - Divisions:', projectDivisions);
    console.log('🔍 State update - Records:', progressRecords.length);
  }, [projectDivisions, progressRecords]);

  // PDF Export function
  const exportToPDF = () => {
    try {
      setExportingPdf(true);
      
      // Create printable HTML content
      const printableContent = `
        <html>
          <head>
            <title>Progress Report</title>
            <style>
              body { font-family: Arial, sans-serif; margin: 20px; }
              .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #333; padding-bottom: 20px; }
              .section { margin-bottom: 30px; }
              table { width: 100%; border-collapse: collapse; margin-top: 10px; }
              th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
              th { background-color: #f5f5f5; font-weight: bold; }
              .progress-bar { background: #e0e0e0; height: 20px; border-radius: 10px; margin: 5px 0; }
              .progress-fill { background: #4CAF50; height: 100%; border-radius: 10px; }
              .division-item { margin: 15px 0; padding: 10px; border: 1px solid #e0e0e0; border-radius: 5px; }
              .completed { background-color: #f0fff0; border-color: #4CAF50; }
            </style>
          </head>
          <body>
            <div class="header">
              <h1>Construction Progress Report</h1>
              <p><strong>Project ID:</strong> ${id}</p>
              <p><strong>Report Date:</strong> ${new Date().toLocaleDateString()}</p>
              <p><strong>Total Records:</strong> ${progressRecords.length} | <strong>Divisions:</strong> ${projectDivisions.length}</p>
            </div>
            
            ${projectDivisions.length > 0 ? `
            <div class="section">
              <h2>Division Progress Summary</h2>
              ${projectDivisions.map(division => {
                const summary = getDivisionProgressSummary()[division];
                const isComplete = summary.latestProgress >= 100;
                return `
                  <div class="division-item ${isComplete ? 'completed' : ''}">
                    <strong>${division}:</strong> ${summary.latestProgress}%
                    ${isComplete ? ' <span style="color: #4CAF50; font-weight: bold;">(COMPLETED)</span>' : ''}
                    <div class="progress-bar">
                      <div class="progress-fill" style="width: ${summary.latestProgress}%"></div>
                    </div>
                    <small>${summary.recordCount} records | Last updated: ${summary.lastUpdated ? new Date(summary.lastUpdated).toLocaleDateString() : 'Never'}</small>
                  </div>
                `;
              }).join('')}
            </div>
            ` : '<p>No divisions available.</p>'}
            
            ${progressRecords.length > 0 ? `
            <div class="section">
              <h2>Progress Records</h2>
              <table>
                <thead>
                  <tr>
                    <th>Division</th>
                    <th>Progress</th>
                    <th>Date</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  ${progressRecords
                    .sort((a, b) => new Date(b.date) - new Date(a.date))
                    .map(record => `
                      <tr>
                        <td>${record.division}</td>
                        <td>${record.progress}%</td>
                        <td>${new Date(record.date).toLocaleDateString()}</td>
                        <td>${record.description || 'No description'}</td>
                      </tr>
                    `).join('')}
                </tbody>
              </table>
            </div>
            ` : '<p>No progress records available.</p>'}
            
            <div class="section">
              <p style="text-align: center; color: #666; font-size: 12px;">
                Generated on ${new Date().toLocaleString()} | Progress Management System
              </p>
            </div>
          </body>
        </html>
      `;
      
      const printWindow = window.open('', '_blank');
      printWindow.document.write(printableContent);
      printWindow.document.close();
      
      setTimeout(() => {
        printWindow.print();
        printWindow.onafterprint = () => printWindow.close();
      }, 500);
      
      setSuccess('PDF export opened in print dialog!');
      
    } catch (err) {
      console.error('❌ PDF export error:', err);
      setError('Failed to export PDF: ' + err.message);
    } finally {
      setExportingPdf(false);
    }
  };

  // Validate progress input
  const validateProgress = (division, newProgress) => {
    if (!division) {
      return { isValid: false, message: 'Please select a division first' };
    }
    
    const currentProgress = currentDivisionProgress[division]?.progress || 0;
    newProgress = parseInt(newProgress);
    
    if (isNaN(newProgress)) {
      return { isValid: false, message: 'Progress must be a number' };
    }
    
    if (newProgress < 0 || newProgress > 100) {
      return { isValid: false, message: 'Progress must be between 0 and 100' };
    }
    
    if (newProgress <= currentProgress) {
      return { 
        isValid: false, 
        message: `Progress must be greater than current progress (${currentProgress}%)` 
      };
    }
    
    if (currentProgress >= 100) {
      return { 
        isValid: false, 
        message: 'This division is already at 100% completion' 
      };
    }
    
    return { isValid: true, message: '' };
  };

  // Handle division change in form
  const handleDivisionChange = (division) => {
    const currentProgress = currentDivisionProgress[division]?.progress || 0;
    
    setFormData({
      ...formData,
      division: division,
      progress: ''
    });
    
    setError('');
    if (division && currentProgress > 0) {
      setSuccess(`Current progress for ${division}: ${currentProgress}%`);
    } else if (division) {
      setSuccess(`First progress record for ${division}`);
    }
  };

  // Handle progress input change with validation
  const handleProgressChange = (progressValue) => {
    setFormData({
      ...formData,
      progress: progressValue
    });
    
    if (error && error.includes('Progress must be')) {
      setError('');
    }
    
    if (formData.division && progressValue) {
      const validation = validateProgress(formData.division, progressValue);
      if (!validation.isValid) {
        setError(validation.message);
      } else {
        setError('');
      }
    }
  };

  // Add progress function
  const handleAddProgress = async () => {
    try {
      setLoading(true);
      setError('');

      if (!formData.division) {
        setError('Please select a division');
        return;
      }

      if (!formData.progress) {
        setError('Please enter progress percentage');
        return;
      }

      const progressValue = parseInt(formData.progress);
      if (isNaN(progressValue)) {
        setError('Progress must be a valid number');
        return;
      }

      const validation = validateProgress(formData.division, progressValue);
      if (!validation.isValid) {
        setError(validation.message);
        return;
      }

      const progressData = {
        projectId: id,
        division: formData.division,
        progress: progressValue,
        date: formData.date,
        description: formData.description || ''
      };

      console.log('🚀 Sending POST request:', progressData);

      const response = await fetch(`${API_URL}/progress`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(progressData),
      });

      console.log('📨 Response status:', response.status);

      const responseText = await response.text();
      console.log('📨 Raw response text:', responseText);

      let data;
      try {
        data = responseText ? JSON.parse(responseText) : {};
      } catch (parseError) {
        console.error('❌ JSON parse error:', parseError);
        throw new Error(`Server returned invalid JSON: ${responseText.substring(0, 200)}`);
      }

      if (!response.ok) {
        console.error('❌ Server returned error:', data);
        throw new Error(data.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      if (!data.success) {
        console.error('❌ Server returned success:false:', data);
        throw new Error(data.message || 'Server returned failure');
      }

      console.log('✅ POST successful! Server response:', data);
      setSuccess(`Progress for ${formData.division} updated to ${progressValue}% successfully!`);
      setShowAddForm(false);
      resetForm();
      
      await fetchData();
      
    } catch (err) {
      console.error('💥 POST failed:', err);
      setError('Failed to add record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'division') {
      handleDivisionChange(value);
    } else if (name === 'progress') {
      handleProgressChange(value);
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const resetForm = () => {
    setFormData({
      division: '',
      progress: '',
      date: new Date().toISOString().split('T')[0],
      description: ''
    });
    setError('');
  };

  // Helper function to get division progress summary
  const getDivisionProgressSummary = () => {
    const summary = {};
    
    projectDivisions.forEach(division => {
      const currentProgress = currentDivisionProgress[division];
      summary[division] = {
        latestProgress: currentProgress?.progress || 0,
        recordCount: progressRecords.filter(record => record.division === division).length,
        lastUpdated: currentProgress?.date || null,
        isComplete: (currentProgress?.progress || 0) >= 100
      };
    });
    
    return summary;
  };

  if (loading && progressRecords.length === 0) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader className="animate-spin h-8 w-8 text-blue-500 mb-4" />
          <p className="text-gray-600">Loading project data...</p>
        </div>
      </div>
    );
  }

  const divisionSummary = getDivisionProgressSummary();

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeItem="projects" />
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow p-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">Progress Management</h1>
              <div className="flex space-x-2">
                {progressRecords.length > 0 && (
                  <button 
                    onClick={exportToPDF}
                    disabled={exportingPdf}
                    className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600 disabled:bg-gray-400 flex items-center"
                  >
                    {exportingPdf ? (
                      <Loader className="animate-spin mr-2" size={16} />
                    ) : (
                      <Download size={16} className="mr-2" />
                    )}
                    Export PDF
                  </button>
                )}
                <button
                  onClick={() => navigate(`/admin/projectsection/details/${id}`)}
                  className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded"
                >
                  Back to Project
                </button>
              </div>
            </div>
            
            {error && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded flex items-start">
                <AlertCircle className="text-red-500 mr-2 mt-0.5 flex-shrink-0" size={16} />
                <div className="flex-1">
                  <p className="text-sm text-red-600">{error}</p>
                  <button onClick={() => setError('')} className="mt-2 text-sm text-red-600">
                    Dismiss
                  </button>
                </div>
              </div>
            )}
            {success && (
              <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded">
                <p className="text-sm text-green-600">{success}</p>
              </div>
            )}
            <div className="mt-2 p-3 bg-blue-50 rounded">
              <p className="text-sm">
                <strong>Project ID:</strong> {id} | 
                <strong> Divisions:</strong> {projectDivisions.length} | 
                <strong> Records:</strong> {progressRecords.length}
              </p>
              <div className="mt-2 space-x-2">
                {/* <button 
                  onClick={fetchData}
                  className="bg-blue-500 text-white px-3 py-1 rounded text-sm"
                >
                  Refresh Data
                </button>
                <button 
                  onClick={testAPIEndpoints}
                  className="bg-gray-500 text-white px-3 py-1 rounded text-sm"
                >
                  Test APIs
                </button> */}
              </div>
            </div>
          </div>
        </header>
        
        <main className="flex-grow py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            {/* Division Progress Summary */}
            {projectDivisions.length > 0 ? (
              <div className="mb-6 bg-white p-4 rounded shadow">
                <h3 className="text-lg font-semibold mb-3">Division Progress Summary</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {projectDivisions.map((division) => {
                    const summary = divisionSummary[division];
                    const progress = summary.latestProgress;
                    const isComplete = summary.isComplete;
                    
                    return (
                      <div key={division} className={`border rounded-lg p-3 ${isComplete ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'}`}>
                        <div className="flex justify-between items-center mb-2">
                          <span className={`font-medium ${isComplete ? 'text-green-800' : 'text-gray-800'}`}>
                            {division}
                            {isComplete && <span className="ml-2 text-xs bg-green-100 text-green-800 px-2 py-1 rounded">COMPLETED</span>}
                          </span>
                          <span className="text-sm bg-blue-100 text-blue-800 px-2 py-1 rounded">
                            {summary.recordCount} records
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className={`h-2 rounded-full transition-all duration-300 ${isComplete ? 'bg-green-500' : 'bg-blue-500'}`}
                              style={{ width: `${progress}%` }}
                            ></div>
                          </div>
                          <span className={`text-sm font-semibold w-12 ${isComplete ? 'text-green-700' : 'text-gray-700'}`}>
                            {progress}%
                          </span>
                        </div>
                        {summary.lastUpdated && (
                          <p className="text-xs text-gray-500 mt-1">
                            Last updated: {new Date(summary.lastUpdated).toLocaleDateString()}
                          </p>
                        )}
                        {!isComplete && progress > 0 && (
                          <p className="text-xs text-blue-600 mt-1">
                            Next progress must be greater than {progress}%
                          </p>
                        )}
                        {progress === 0 && (
                          <p className="text-xs text-green-600 mt-1">
                            Ready for first progress entry
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-6 text-center">
                <h3 className="text-lg font-semibold text-yellow-800 mb-2">No Divisions Available</h3>
                <p className="text-yellow-700 mb-4">
                  {progressRecords.length === 0 
                    ? "No divisions found and no progress records to extract divisions from." 
                    : "Divisions will be extracted once progress records are added."}
                </p>
                <div className="space-x-2">
                  <button 
                    onClick={fetchData}
                    className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600"
                  >
                    Check Again
                  </button>
                  <button 
                    onClick={() => setShowAddForm(true)}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                  >
                    Add First Progress
                  </button>
                </div>
              </div>
            )}

            <div className="flex justify-between items-center mb-6">
              <button
                onClick={fetchData}
                className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
              >
                Refresh Data
              </button>
              <button
                onClick={() => setShowAddForm(true)}
                disabled={projectDivisions.length === 0 && progressRecords.length > 0}
                className="bg-green-500 text-white px-4 py-2 rounded flex items-center disabled:bg-gray-400 disabled:cursor-not-allowed hover:bg-green-600"
              >
                <Plus size={20} className="mr-2" />
                Add Progress
              </button>
            </div>

            {/* Records List */}
            <div className="bg-white rounded shadow">
              {progressRecords.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Division</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Progress</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {progressRecords
                        .sort((a, b) => new Date(b.date) - new Date(a.date))
                        .map(record => (
                        <tr key={record._id}>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <span className="font-medium text-gray-900">{record.division}</span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                                <div 
                                  className="bg-green-500 h-2 rounded-full"
                                  style={{ width: `${record.progress}%` }}
                                ></div>
                              </div>
                              <span>{record.progress}%</span>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {new Date(record.date).toLocaleDateString()}
                          </td>
                          <td className="px-6 py-4">
                            {record.description || 'No description'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <div className="p-8 text-center">
                  <p className="text-gray-500 text-lg mb-4">No progress records found</p>
                  {projectDivisions.length === 0 ? (
                    <p className="text-red-500 mb-4">No divisions available to add progress.</p>
                  ) : (
                    <button
                      onClick={() => setShowAddForm(true)}
                      className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    >
                      Create First Record
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        </main>

        {/* Add Form Modal */}
        {showAddForm && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-md w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">Add Progress Record</h2>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Division *</label>
                  <select
                    name="division"
                    value={formData.division}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                  >
                    <option value="">Select Division</option>
                    {projectDivisions.map((division) => {
                      const currentProgress = currentDivisionProgress[division]?.progress || 0;
                      const isComplete = currentProgress >= 100;
                      
                      return (
                        <option 
                          key={division} 
                          value={division}
                          disabled={isComplete}
                        >
                          {division} {isComplete ? '(Completed - 100%)' : currentProgress > 0 ? `(Current: ${currentProgress}%)` : '(No progress yet)'}
                        </option>
                      );
                    })}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Progress (%) *
                    {formData.division && currentDivisionProgress[formData.division] && (
                      <span className="text-blue-600 ml-2">
                        (Current: {currentDivisionProgress[formData.division].progress}%)
                      </span>
                    )}
                    {formData.division && !currentDivisionProgress[formData.division] && (
                      <span className="text-green-600 ml-2">
                        (First progress record)
                      </span>
                    )}
                  </label>
                  <input
                    type="number"
                    name="progress"
                    value={formData.progress}
                    onChange={handleInputChange}
                    min="0"
                    max="100"
                    className="w-full p-2 border rounded"
                    required
                    placeholder={formData.division && currentDivisionProgress[formData.division] ? 
                      `Enter progress greater than ${currentDivisionProgress[formData.division].progress}%` : 
                      'Enter progress (0-100)'}
                  />
                  {formData.division && currentDivisionProgress[formData.division] && (
                    <p className="text-sm text-gray-500 mt-1">
                      Must be greater than current progress: {currentDivisionProgress[formData.division].progress}%
                    </p>
                  )}
                  {formData.division && !currentDivisionProgress[formData.division] && (
                    <p className="text-sm text-green-500 mt-1">
                      This will be the first progress record for {formData.division}
                    </p>
                  )}
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date *</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    rows="3"
                    placeholder="Describe the progress..."
                  ></textarea>
                </div>
              </div>
              
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    resetForm();
                  }}
                  className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-100"
                >
                  Cancel
                </button>
                <button
                  onClick={handleAddProgress}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center"
                  disabled={!formData.division || !formData.progress || !formData.date || loading}
                >
                  {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Save size={20} className="mr-2" />}
                  Save Record
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default UpdateProgress;