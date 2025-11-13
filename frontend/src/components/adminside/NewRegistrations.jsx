import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "./Sidebar";
import { useRegistrationContext } from "./RegistrationContext";
import { URL } from "../../../url";

const Registrations = () => {
  const navigate = useNavigate();
  const { unviewedCount, setUnviewedCount } = useRegistrationContext();
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [expandedProjectId, setExpandedProjectId] = useState(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          navigate("/admin/login");
          return;
        }

        const response = await axios.get(`${URL}/requestform/registrations`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        setProjects(response.data);
        
        // Count unverified projects
        const unverifiedCount = response.data.filter((p) => !p.verified).length;
        setUnviewedCount(unverifiedCount);
        
        setLoading(false);
      } catch (err) {
        console.error("Error fetching projects:", err);
        setError(err.response?.data?.message || "Failed to fetch registrations");
        setLoading(false);
        
        if (err.response?.status === 401) {
          navigate("/admin/login");
        }
      }
    };

    fetchProjects();
  }, [setUnviewedCount, navigate]);

  const toggleDetails = async (projectId) => {
    // First toggle the expansion
    setExpandedProjectId(expandedProjectId === projectId ? null : projectId);

    // If expanding and project is unverified, mark it as verified
    const project = projects.find((p) => p._id === projectId);
    if (expandedProjectId !== projectId && project && !project.verified) {
      try {
        const token = localStorage.getItem("token");
        await axios.patch(`${URL}/requestform/${projectId}/verify`, {}, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        // Update local state
        setProjects(projects.map((p) => 
          p._id === projectId ? { ...p, verified: true } : p
        ));
        
        // Update global count
        setUnviewedCount((prev) => Math.max(0, prev - 1));
      } catch (err) {
        console.error("Error verifying project:", err);
        setError("Failed to mark project as verified");
      }
    }
  };

  const handleDeleteProject = async (projectId) => {
    if (!window.confirm("Are you sure you want to delete this registration?")) {
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.delete(`${URL}/requestform/${projectId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Remove from local state
      const projectToDelete = projects.find(p => p._id === projectId);
      setProjects(projects.filter((p) => p._id !== projectId));
      
      // Update unviewed count if the project was unverified
      if (projectToDelete && !projectToDelete.verified) {
        setUnviewedCount((prev) => Math.max(0, prev - 1));
      }

      // Close details if expanded
      if (expandedProjectId === projectId) {
        setExpandedProjectId(null);
      }
    } catch (err) {
      console.error("Error deleting project:", err);
      setError("Failed to delete registration");
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="registrations" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl text-gray-600">Loading registrations...</div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="registrations" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl text-red-600">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeItem="registrations" />
      <div className="flex-1 overflow-auto">
        <div className="p-8 bg-white m-4 rounded-lg shadow">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-2xl font-bold text-gray-800">Registration Management</h1>
            <div className="flex items-center gap-4">
              <span className="px-3 py-1 bg-orange-500 text-white rounded-full text-sm">
                {unviewedCount} unviewed
              </span>
              <span className="px-3 py-1 bg-gray-500 text-white rounded-full text-sm">
                {projects.length} total
              </span>
            </div>
          </div>

          {projects.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">No project registrations yet.</p>
              <p className="text-gray-400 mt-2">New contact form submissions will appear here.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {projects.map((project) => (
                <div key={project._id} className="border border-gray-200 rounded-lg">
                  <div
                    className="p-4 bg-gray-50 cursor-pointer flex justify-between items-center relative rounded-t-lg hover:bg-gray-100 transition-colors"
                    onClick={() => toggleDetails(project._id)}
                  >
                    <div className="flex items-center">
                      {!project.verified && (
                        <span className="w-3 h-3 bg-red-500 rounded-full mr-3" title="Unviewed"></span>
                      )}
                      <div>
                        <span className="font-medium text-gray-700 block">
                          {project.name}
                        </span>
                        <span className="text-sm text-gray-500">
                          Submitted on {new Date(project.createdAt).toLocaleDateString()} at{" "}
                          {new Date(project.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {!project.verified && (
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">
                          NEW
                        </span>
                      )}
                      <span className="text-sm text-blue-500 font-medium">
                        {expandedProjectId === project._id ? 'Hide Details' : 'View Details'}
                      </span>
                    </div>
                  </div>
                  
                  {expandedProjectId === project._id && (
                    <div className="p-6 bg-white border-t">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                        <div>
                          <p className="text-gray-600 text-sm font-medium mb-1">Client Name</p>
                          <p className="font-semibold text-gray-900">{project.name}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm font-medium mb-1">Email Address</p>
                          <p className="font-semibold text-gray-900">{project.email}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm font-medium mb-1">Phone Number</p>
                          <p className="font-semibold text-gray-900">{project.phoneNo || 'Not provided'}</p>
                        </div>
                        <div>
                          <p className="text-gray-600 text-sm font-medium mb-1">Status</p>
                          <span className={`px-2 py-1 rounded text-xs font-medium ${
                            project.verified 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {project.verified ? 'Viewed' : 'Unviewed'}
                          </span>
                        </div>
                      </div>
                      
                      <div className="mb-6">
                        <p className="text-gray-600 text-sm font-medium mb-2">Message</p>
                        <div className="bg-gray-50 p-4 rounded-lg">
                          <p className="text-gray-900 whitespace-pre-wrap">{project.message}</p>
                        </div>
                      </div>

                      <div className="flex justify-between items-center">
                        <div className="text-sm text-gray-500">
                          Registration ID: {project._id}
                        </div>
                        <div className="flex gap-2">
                          {/* <button
                            onClick={() => handleDeleteProject(project._id)}
                            className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600 transition-colors text-sm"
                          >
                            Delete
                          </button> */}
                          <a
                            href={`mailto:${project.email}?subject=Regarding your construction project inquiry&body=Dear ${project.name},%0D%0A%0D%0AThank you for your interest in our construction services.`}
                            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm"
                          >
                            Reply via Email
                          </a>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-end mt-8">
            <button
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded hover:bg-gray-300 transition-colors"
              onClick={() => navigate('/admin')}
            >
              Back to Dashboard
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Registrations;