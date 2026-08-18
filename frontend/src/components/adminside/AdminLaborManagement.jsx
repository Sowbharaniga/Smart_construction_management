import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash, Save, X, Calendar, ChevronDown, ChevronUp, Loader } from 'lucide-react';
import Sidebar from './Sidebar';
import { URL } from '../../../url';

const AdminLaborManagement = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [laborRecords, setLaborRecords] = useState([]);
  const [totalLaborCost, setTotalLaborCost] = useState(0);
  const [laborTypes] = useState([
    { type: 'Mason', dailyRate: 800 },
    { type: 'Helper', dailyRate: 500 },
    { type: 'Carpenter', dailyRate: 750 },
    { type: 'Electrician', dailyRate: 900 },
    { type: 'Plumber', dailyRate: 850 },
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    laborType: '',
    numberOfWorkers: 1,
    date: new Date().toISOString().split('T')[0],
    rate: '',
    description: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [searchDate, setSearchDate] = useState('');
  const [expandedDates, setExpandedDates] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const parseJsonResponse = async (response) => {
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      return await response.json();
    }
    const text = await response.text();
    const isHtml = text.trim().startsWith('<!DOCTYPE') || text.trim().startsWith('<html') || text.includes('<body');
    const cleanMsg = isHtml 
      ? `Server returned HTML (${response.status}). Ensure the backend server is running on port 3001.` 
      : text.slice(0, 150) || `HTTP error ${response.status}`;
    throw new Error(cleanMsg);
  };


  // Fetch labor records from backend
  const fetchLaborRecords = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await fetch(`${URL}/labor/project/${id}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
      });
      
      const data = await parseJsonResponse(response);
      
      if (response.ok && data.success) {
        setLaborRecords(data.laborRecords || []);
        setTotalLaborCost(data.totalLaborCost || 0);
      } else {
        throw new Error(data.message || 'Failed to fetch labor records');
      }
    } catch (err) {
      console.error('Error fetching labor records:', err);
      setError('Error fetching labor records: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLaborRecords();
  }, [id]);

  const toggleDateExpansion = (date) => {
    setExpandedDates({
      ...expandedDates,
      [date]: !expandedDates[date],
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    
    if (name === 'laborType') {
      const selectedType = laborTypes.find(type => type.type === value);
      setFormData({
        ...formData,
        laborType: value,
        rate: selectedType ? selectedType.dailyRate : '',
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const calculateTotalWage = (rate, numberOfWorkers) => {
    return rate * numberOfWorkers;
  };

  const handleAddRecord = async () => {
    try {
      setLoading(true);
      setError('');
      
      const recordData = {
        projectId: id,
        laborType: formData.laborType,
        numberOfWorkers: parseInt(formData.numberOfWorkers),
        date: formData.date,
        rate: parseInt(formData.rate),
        description: formData.description,
      };

      const response = await fetch(`${URL}/labor`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(recordData),
      });

      const data = await parseJsonResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to add labor record');
      }

      setSuccess('Labor record added successfully!');
      setShowAddForm(false);
      resetForm();
      fetchLaborRecords();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error adding labor record:', err);
      setError('Error adding labor record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditRecord = async () => {
    try {
      setLoading(true);
      setError('');

      const updatedData = {
        laborType: formData.laborType,
        numberOfWorkers: parseInt(formData.numberOfWorkers),
        date: formData.date,
        rate: parseInt(formData.rate),
        description: formData.description,
      };

      const response = await fetch(`${URL}/labor/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(updatedData),
      });

      const data = await parseJsonResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to update labor record');
      }

      setSuccess('Labor record updated successfully!');
      setEditingId(null);
      setShowAddForm(false);
      resetForm();
      fetchLaborRecords();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating labor record:', err);
      setError('Error updating labor record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecord = async (laborId) => {
    if (!window.confirm('Are you sure you want to delete this labor record?')) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${URL}/labor/${laborId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      const data = await parseJsonResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete labor record');
      }

      setSuccess('Labor record deleted successfully!');
      fetchLaborRecords();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error deleting labor record:', err);
      setError('Error deleting labor record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      laborType: '',
      numberOfWorkers: 1,
      date: new Date().toISOString().split('T')[0],
      rate: '',
      description: '',
    });
  };

  const startEditing = (record) => {
    setFormData({
      laborType: record.laborType,
      numberOfWorkers: record.numberOfWorkers,
      date: new Date(record.date).toISOString().split('T')[0],
      rate: record.rate.toString(),
      description: record.description,
    });
    setEditingId(record._id);
    setShowAddForm(true);
  };

  const handleSearchDateChange = (e) => {
    setSearchDate(e.target.value);
  };

  // Filter and group records by date
  const filteredRecords = laborRecords.filter(record =>
    !searchDate || new Date(record.date).toISOString().split('T')[0] === searchDate
  );

  const recordsByDate = filteredRecords.reduce((acc, record) => {
    const dateStr = new Date(record.date).toISOString().split('T')[0];
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(record);
    return acc;
  }, {});

  const sortedDates = Object.keys(recordsByDate).sort((a, b) => new Date(b) - new Date(a));

  const dailyTotals = {};
  sortedDates.forEach(date => {
    dailyTotals[date] = recordsByDate[date].reduce((sum, record) => sum + record.totalWage, 0);
  });

  if (loading && laborRecords.length === 0) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader className="animate-spin h-8 w-8 text-green-500 mb-4" />
          <p className="text-gray-600">Loading labor records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100 relative">
      <Sidebar activeItem="projects" />
      <div className="flex-1 flex flex-col">
        <header className="bg-white shadow p-4">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <h1 className="text-2xl font-bold text-gray-900">Labor Management</h1>
            {error && (
              <div className="mt-2 p-3 bg-red-50 border border-red-200 rounded">
                <p className="text-sm text-red-600 flex items-center">
                  <span className="mr-2">❌</span>
                  {error}
                </p>
                <button
                  onClick={() => setError('')}
                  className="mt-2 text-sm text-red-600 hover:text-red-800"
                >
                  Dismiss
                </button>
              </div>
            )}
            {success && (
              <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded">
                <p className="text-sm text-green-600 flex items-center">
                  <span className="mr-2">✅</span>
                  {success}
                </p>
              </div>
            )}
            <p className="text-xs text-gray-500 mt-2">Project ID: {id} | Records: {laborRecords.length}</p>
          </div>
        </header>
        
        <main className="flex-grow py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <button
                  onClick={fetchLaborRecords}
                  className="bg-blue-500 text-white px-4 py-2 rounded flex items-center hover:bg-blue-600 disabled:bg-gray-400"
                  disabled={loading}
                >
                  {loading ? <Loader className="animate-spin mr-2" size={20} /> : 'Refresh'}
                </button>
              </div>
              <button
                onClick={() => setShowAddForm(true)}
                className="bg-green-500 text-white px-4 py-2 rounded flex items-center hover:bg-green-600 disabled:bg-gray-400"
                disabled={loading}
              >
                {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Plus size={20} className="mr-2" />}
                Add Labor Record
              </button>
            </div>

            <div className="bg-white p-4 rounded shadow mb-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <Calendar className="mr-2" size={20} />
                Search Records
              </h2>
              <div className="grid grid-cols-1 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Search by Date</label>
                  <input
                    type="date"
                    value={searchDate}
                    onChange={handleSearchDateChange}
                    className="w-full p-2 border rounded"
                  />
                  {searchDate && (
                    <button
                      onClick={() => setSearchDate('')}
                      className="mt-2 text-sm text-blue-600 hover:text-blue-800"
                    >
                      Clear filter
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              {sortedDates.length > 0 ? (
                sortedDates.map(date => (
                  <div key={date} className="bg-white rounded shadow overflow-hidden">
                    <div
                      className="bg-gray-200 p-3 flex justify-between items-center cursor-pointer hover:bg-gray-300"
                      onClick={() => toggleDateExpansion(date)}
                    >
                      <div className="flex items-center">
                        {expandedDates[date] ? <ChevronUp size={20} className="mr-2" /> : <ChevronDown size={20} className="mr-2" />}
                        <h3 className="font-semibold">
                          {new Date(date).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </h3>
                        <span className="ml-2 text-sm text-gray-600">
                          ({recordsByDate[date].length} records)
                        </span>
                      </div>
                      <div className="font-semibold text-green-600">
                        Daily Total: ₹{dailyTotals[date].toLocaleString()}
                      </div>
                    </div>
                    {expandedDates[date] && (
                      <div className="overflow-x-auto">
                        <table className="min-w-full divide-y divide-gray-200">
                          <thead className="bg-gray-50">
                            <tr>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Labor Type</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Workers</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Rate (₹)</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total (₹)</th>
                              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                            </tr>
                          </thead>
                          <tbody className="bg-white divide-y divide-gray-200">
                            {recordsByDate[date].map(record => (
                              <tr key={record._id}>
                                <td className="px-6 py-4 whitespace-nowrap">
                                  {record.laborType}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">{record.numberOfWorkers}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{record.rate.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap">{record.description}</td>
                                <td className="px-6 py-4 whitespace-nowrap font-medium">{record.totalWage.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                  <div className="flex justify-end gap-2">
                                    <button
                                      onClick={() => startEditing(record)}
                                      className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600 text-sm disabled:bg-gray-400"
                                      disabled={loading}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      onClick={() => handleDeleteRecord(record._id)}
                                      className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600 text-sm disabled:bg-gray-400"
                                      disabled={loading}
                                    >
                                      Delete
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                ))
              ) : (
                <div className="bg-white p-8 rounded shadow text-center">
                  <p className="text-gray-500 text-lg mb-4">
                    {laborRecords.length === 0 ? 'No labor records found for this project' : 'No records match your search'}
                  </p>
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
                    disabled={loading}
                  >
                    Create Your First Record
                  </button>
                </div>
              )}
            </div>

            {laborRecords.length > 0 && (
              <div className="mt-6 bg-white p-4 rounded shadow">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold">Total Labor Cost for Project</h2>
                  <div className="text-xl font-bold text-green-600">
                    ₹{totalLaborCost.toLocaleString()}
                  </div>
                </div>
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => navigate(`/admin/projectsection/details/${id}`)}
                className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded"
              >
                Back to Project
              </button>
            </div>
          </div>
        </main>

        {/* Add/Edit Form Modal */}
        {(showAddForm || editingId !== null) && (
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg max-w-2xl w-full p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  {editingId !== null ? 'Edit Labor Record' : 'Add Labor Record'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingId(null);
                    resetForm();
                  }}
                  className="text-gray-500 hover:text-gray-700"
                  disabled={loading}
                >
                  <X size={24} />
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Labor Type</label>
                  <select
                    name="laborType"
                    value={formData.laborType}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  >
                    <option value="">Select Labor Type</option>
                    {laborTypes.map((type, index) => (
                      <option key={index} value={type.type}>
                        {type.type} (₹{type.dailyRate}/day)
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Number of Workers</label>
                  <input
                    type="number"
                    name="numberOfWorkers"
                    value={formData.numberOfWorkers}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Daily Rate (₹)</label>
                  <input
                    type="number"
                    name="rate"
                    value={formData.rate}
                    onChange={handleInputChange}
                    min="0"
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                </div>
              </div>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Work Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  rows="3"
                  placeholder="Describe the work performed"
                  disabled={loading}
                ></textarea>
              </div>
              <div className="mb-4 p-3 bg-gray-50 rounded">
                <p className="text-sm text-gray-700">
                  <strong>Total Wage:</strong> ₹{calculateTotalWage(
                    parseInt(formData.rate || 0), 
                    parseInt(formData.numberOfWorkers || 0)
                  ).toLocaleString()}
                </p>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => {
                    setShowAddForm(false);
                    setEditingId(null);
                    resetForm();
                  }}
                  className="px-4 py-2 border rounded text-gray-700 hover:bg-gray-100 disabled:bg-gray-200"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  onClick={editingId !== null ? handleEditRecord : handleAddRecord}
                  className="px-4 py-2 bg-green-500 text-white rounded hover:bg-green-600 flex items-center disabled:bg-gray-400"
                  disabled={!formData.laborType || !formData.numberOfWorkers || !formData.date || !formData.rate || loading}
                >
                  {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Save size={20} className="mr-2" />}
                  {editingId !== null ? 'Update Record' : 'Save Record'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminLaborManagement;