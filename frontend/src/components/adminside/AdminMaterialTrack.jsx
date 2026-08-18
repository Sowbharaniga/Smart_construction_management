import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash, Save, X, Calendar, ChevronDown, ChevronUp, Loader } from 'lucide-react';
import Sidebar from './Sidebar';
import { URL } from '../../../url';

const AdminMaterialTrack = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const API_URL = URL;


  const [materialRecords, setMaterialRecords] = useState([]);
  const [totalMaterialCost, setTotalMaterialCost] = useState(0);
  const [materialsList] = useState([
    'Cement', 'Steel Bar', 'Sand', 'Gravel', 'Bricks', 
    'Tiles', 'Paint', 'PVC Pipes', 'Electrical Wires', 'Windows'
  ]);
  const [divisionsList] = useState([
    'Foundation', 'Structure', 'Finishing', 'Electrical', 'Plumbing'
  ]);
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    materialType: '',
    division: '',
    quantity: 1,
    unit: '',
    description: '',
    date: new Date().toISOString().split('T')[0],
    recordType: 'usage', // 'usage' or 'purchase'
    // Purchase specific fields
    supplier: '',
    unitPrice: '',
    deliveryNote: '',
    invoiceNumber: ''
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
      ? `Server returned HTML (${response.status}). Ensure backend is running on port 3001.` 
      : text.slice(0, 150) || `HTTP error ${response.status}`;
    throw new Error(cleanMsg);
  };

  // Fetch material records from backend
  const fetchMaterialRecords = async () => {
    try {
      setLoading(true);
      setError('');
      
      const url = `${API_URL}/materials/project/${id}`;
      console.log('🔄 Frontend: Fetching from URL:', url);
      
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
      });
      
      const data = await parseJsonResponse(response);
      console.log('📦 Frontend: Full API response:', data);
      
      if (response.ok && data.success) {
        // Combine usage and purchase records for the main list
        const allRecords = [...(data.usageRecords || []), ...(data.purchaseRecords || [])];
        setMaterialRecords(allRecords);
        setTotalMaterialCost(data.totalMaterialCost || 0);
        console.log('✅ Frontend: State updated with', allRecords.length, 'records');
      } else {
        throw new Error(data.message || 'Failed to fetch material records');
      }
    } catch (err) {
      console.error('❌ Frontend: Error fetching material records:', err);
      setError('Error fetching material records: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaterialRecords();
  }, [id]);

  const toggleDateExpansion = (date) => {
    setExpandedDates({
      ...expandedDates,
      [date]: !expandedDates[date],
    });
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const calculateTotalCost = (unitPrice, quantity) => {
    return unitPrice * quantity;
  };

  const handleAddRecord = async () => {
    try {
      setLoading(true);
      setError('');
      
      let recordData;
      let endpoint;

      if (formData.recordType === 'usage') {
        recordData = {
          projectId: id,
          materialType: formData.materialType,
          division: formData.division,
          quantity: parseInt(formData.quantity),
          unit: formData.unit,
          description: formData.description,
          date: formData.date,
          recordType: 'usage'
        };
        endpoint = `${API_URL}/materials/usage`;
      } else {
        recordData = {
          projectId: id,
          materialType: formData.materialType,
          quantity: parseInt(formData.quantity),
          date: formData.date,
          supplier: formData.supplier,
          unitPrice: parseFloat(formData.unitPrice),
          deliveryNote: formData.deliveryNote,
          invoiceNumber: formData.invoiceNumber,
          recordType: 'purchase'
        };
        endpoint = `${API_URL}/materials/purchase`;
      }

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(recordData),
      });

      const data = await parseJsonResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || `Failed to add material ${formData.recordType} record`);
      }

      setSuccess(`Material ${formData.recordType} record added successfully!`);
      setShowAddForm(false);
      resetForm();
      fetchMaterialRecords();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error adding material record:', err);
      setError('Error adding material record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleEditRecord = async () => {
    try {
      setLoading(true);
      setError('');

      const updatedData = {
        materialType: formData.materialType,
        division: formData.division,
        quantity: parseInt(formData.quantity),
        unit: formData.unit,
        description: formData.description,
        date: formData.date,
        supplier: formData.supplier,
        unitPrice: parseFloat(formData.unitPrice || 0),
        deliveryNote: formData.deliveryNote,
        invoiceNumber: formData.invoiceNumber,
      };

      const response = await fetch(`${API_URL}/materials/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        },
        body: JSON.stringify(updatedData),
      });

      const data = await parseJsonResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to update material record');
      }

      setSuccess('Material record updated successfully!');
      setEditingId(null);
      setShowAddForm(false);
      resetForm();
      fetchMaterialRecords();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error updating material record:', err);
      setError('Error updating material record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRecord = async (materialId) => {
    if (!window.confirm('Are you sure you want to delete this material record?')) {
      return;
    }

    try {
      setLoading(true);
      setError('');

      const response = await fetch(`${API_URL}/materials/${materialId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
        }
      });

      const data = await parseJsonResponse(response);

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to delete material record');
      }

      setSuccess('Material record deleted successfully!');
      fetchMaterialRecords();
      
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      console.error('Error deleting material record:', err);
      setError('Error deleting material record: ' + err.message);
    } finally {
      setLoading(false);
    }
  };


  const resetForm = () => {
    setFormData({
      materialType: '',
      division: '',
      quantity: 1,
      unit: '',
      description: '',
      date: new Date().toISOString().split('T')[0],
      recordType: 'usage',
      supplier: '',
      unitPrice: '',
      deliveryNote: '',
      invoiceNumber: ''
    });
  };

  const startEditing = (record) => {
    setFormData({
      materialType: record.materialType,
      division: record.division || '',
      quantity: record.quantity,
      unit: record.unit || '',
      description: record.description || '',
      date: new Date(record.date).toISOString().split('T')[0],
      recordType: record.recordType,
      supplier: record.supplier || '',
      unitPrice: record.unitPrice || '',
      deliveryNote: record.deliveryNote || '',
      invoiceNumber: record.invoiceNumber || ''
    });
    setEditingId(record._id);
    setShowAddForm(true);
  };

  const handleSearchDateChange = (e) => {
    setSearchDate(e.target.value);
  };

  // Filter and group records by date
  const filteredRecords = materialRecords.filter(record =>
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
    dailyTotals[date] = recordsByDate[date].reduce((sum, record) => {
      if (record.recordType === 'purchase') {
        return sum + (record.totalCost || 0);
      }
      return sum;
    }, 0);
  });

  // Separate usage and purchase records for display
  const usageRecords = materialRecords.filter(record => record.recordType === 'usage');
  const purchaseRecords = materialRecords.filter(record => record.recordType === 'purchase');

  if (loading && materialRecords.length === 0) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 flex flex-col items-center justify-center">
          <Loader className="animate-spin h-8 w-8 text-blue-500 mb-4" />
          <p className="text-gray-600">Loading material records...</p>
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
            <h1 className="text-2xl font-bold text-gray-900">Material Tracking</h1>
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
            <p className="text-xs text-gray-500 mt-2">Project ID: {id} | Records: {materialRecords.length}</p>
          </div>
        </header>
        
        <main className="flex-grow py-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="flex justify-between items-center mb-6">
              <div>
                <button
                  onClick={fetchMaterialRecords}
                  className="bg-blue-500 text-white px-4 py-2 rounded flex items-center hover:bg-blue-600 disabled:bg-gray-400"
                  disabled={loading}
                >
                  {loading ? <Loader className="animate-spin mr-2" size={20} /> : 'Refresh'}
                </button>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setFormData({...formData, recordType: 'usage'});
                    setShowAddForm(true);
                  }}
                  className="bg-green-500 text-white px-4 py-2 rounded flex items-center hover:bg-green-600 disabled:bg-gray-400"
                  disabled={loading}
                >
                  {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Plus size={20} className="mr-2" />}
                  Add Usage
                </button>
                <button
                  onClick={() => {
                    setFormData({...formData, recordType: 'purchase'});
                    setShowAddForm(true);
                  }}
                  className="bg-purple-500 text-white px-4 py-2 rounded flex items-center hover:bg-purple-600 disabled:bg-gray-400"
                  disabled={loading}
                >
                  {loading ? <Loader className="animate-spin mr-2" size={20} /> : <Plus size={20} className="mr-2" />}
                  Add Purchase
                </button>
              </div>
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

            {/* Usage Records Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">Material Usage Records ({usageRecords.length})</h3>
              <div className="space-y-4">
                {sortedDates.length > 0 ? (
                  sortedDates.map(date => {
                    const dateUsageRecords = recordsByDate[date].filter(record => record.recordType === 'usage');
                    if (dateUsageRecords.length === 0) return null;
                    
                    return (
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
                              ({dateUsageRecords.length} usage records)
                            </span>
                          </div>
                        </div>
                        {expandedDates[date] && (
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Division</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Description</th>
                                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {dateUsageRecords.map(record => (
                                  <tr key={record._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      {record.materialType}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">{record.division}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{record.quantity} {record.unit}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{record.description}</td>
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
                    );
                  })
                ) : (
                  usageRecords.length === 0 && (
                    <div className="bg-white p-8 rounded shadow text-center">
                      <p className="text-gray-500 text-lg mb-4">No material usage records found</p>
                      <button
                        onClick={() => {
                          setFormData({...formData, recordType: 'usage'});
                          setShowAddForm(true);
                        }}
                        className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 disabled:bg-gray-400"
                        disabled={loading}
                      >
                        Create Your First Usage Record
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>

            {/* Purchase Records Section */}
            <div className="mb-8">
              <h3 className="text-lg font-semibold mb-4">Purchase Records ({purchaseRecords.length})</h3>
              <div className="space-y-4">
                {sortedDates.length > 0 ? (
                  sortedDates.map(date => {
                    const datePurchaseRecords = recordsByDate[date].filter(record => record.recordType === 'purchase');
                    if (datePurchaseRecords.length === 0) return null;
                    
                    return (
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
                              ({datePurchaseRecords.length} purchase records)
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
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Material</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Supplier</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Unit Price</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Total Cost</th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Invoice</th>
                                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {datePurchaseRecords.map(record => (
                                  <tr key={record._id}>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                      {record.materialType}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">{record.supplier}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{record.quantity}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">₹{record.unitPrice}</td>
                                    <td className="px-6 py-4 whitespace-nowrap font-medium">₹{record.totalCost.toLocaleString()}</td>
                                    <td className="px-6 py-4 whitespace-nowrap">{record.invoiceNumber}</td>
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
                    );
                  })
                ) : (
                  purchaseRecords.length === 0 && (
                    <div className="bg-white p-8 rounded shadow text-center">
                      <p className="text-gray-500 text-lg mb-4">No purchase records found</p>
                      <button
                        onClick={() => {
                          setFormData({...formData, recordType: 'purchase'});
                          setShowAddForm(true);
                        }}
                        className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600 disabled:bg-gray-400"
                        disabled={loading}
                      >
                        Create Your First Purchase Record
                      </button>
                    </div>
                  )
                )}
              </div>
            </div>

            {purchaseRecords.length > 0 && (
              <div className="mt-6 bg-white p-4 rounded shadow">
                <div className="flex justify-between items-center">
                  <h2 className="text-lg font-semibold">Total Material Cost for Project</h2>
                  <div className="text-xl font-bold text-green-600">
                    ₹{totalMaterialCost.toLocaleString()}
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
            <div className="bg-white rounded-lg max-w-4xl w-full p-6 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">
                  {editingId !== null ? 'Edit Material Record' : `Add Material ${formData.recordType === 'usage' ? 'Usage' : 'Purchase'}`}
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Material Type</label>
                  <select
                    name="materialType"
                    value={formData.materialType}
                    onChange={handleInputChange}
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  >
                    <option value="">Select Material</option>
                    {materialsList.map((material, index) => (
                      <option key={index} value={material}>
                        {material}
                      </option>
                    ))}
                  </select>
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
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    name="quantity"
                    value={formData.quantity}
                    onChange={handleInputChange}
                    min="1"
                    className="w-full p-2 border rounded"
                    required
                    disabled={loading}
                  />
                </div>

                {formData.recordType === 'usage' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Division</label>
                      <select
                        name="division"
                        value={formData.division}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                        required
                        disabled={loading}
                      >
                        <option value="">Select Division</option>
                        {divisionsList.map((division, index) => (
                          <option key={index} value={division}>
                            {division}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
                      <input
                        type="text"
                        name="unit"
                        value={formData.unit}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                        placeholder="bags, pieces, meters, etc."
                        required
                        disabled={loading}
                      />
                    </div>
                  </>
                )}

                {formData.recordType === 'purchase' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                      <input
                        type="text"
                        name="supplier"
                        value={formData.supplier}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                        required
                        disabled={loading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Unit Price (₹)</label>
                      <input
                        type="number"
                        name="unitPrice"
                        value={formData.unitPrice}
                        onChange={handleInputChange}
                        min="0"
                        step="0.01"
                        className="w-full p-2 border rounded"
                        required
                        disabled={loading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Delivery Note</label>
                      <input
                        type="text"
                        name="deliveryNote"
                        value={formData.deliveryNote}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                        required
                        disabled={loading}
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
                      <input
                        type="text"
                        name="invoiceNumber"
                        value={formData.invoiceNumber}
                        onChange={handleInputChange}
                        className="w-full p-2 border rounded"
                        required
                        disabled={loading}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  className="w-full p-2 border rounded"
                  rows="3"
                  placeholder="Describe the material usage or purchase details"
                  disabled={loading}
                ></textarea>
              </div>

              {formData.recordType === 'purchase' && formData.unitPrice && formData.quantity && (
                <div className="mb-4 p-3 bg-gray-50 rounded">
                  <p className="text-sm text-gray-700">
                    <strong>Total Cost:</strong> ₹{calculateTotalCost(
                      parseFloat(formData.unitPrice || 0), 
                      parseInt(formData.quantity || 0)
                    ).toLocaleString()}
                  </p>
                </div>
              )}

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
                  disabled={!formData.materialType || !formData.quantity || loading}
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

export default AdminMaterialTrack;