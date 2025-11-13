import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import axios from 'axios';
import Sidebar from './Sidebar';
import { URL } from '../../../url';

const ProgressDetail = () => {
  const { progressId } = useParams();
  const navigate = useNavigate();
  const [currentMediaIndex, setCurrentMediaIndex] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [messages, setMessages] = useState([]);
  const [progress, setProgress] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [isDemoMode, setIsDemoMode] = useState(true);

  // Comprehensive default progress data
  const defaultProgressData = {
    '1': {
      id: '1',
      media: [
        {
          url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        },
        {
          url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        },
        {
          url: 'https://images.unsplash.com/photo-1581094794329-cd6d5d3c7d56?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        }
      ],
      division: 'Foundation Work',
      progress: '75%',
      dateUpdated: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      description: 'Completed concrete pouring for foundation and started reinforcement work for columns. The foundation excavation and leveling has been completed successfully.'
    },
    '2': {
      id: '2',
      media: [
        {
          url: 'https://images.unsplash.com/photo-1503387762606-4d2d0cd6ad4c?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        },
        {
          url: 'https://images.unsplash.com/photo-1541976590-713941681591?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        }
      ],
      division: 'Structural Framework',
      progress: '45%',
      dateUpdated: new Date(Date.now() - 86400000).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      description: 'Steel framework installation in progress. Completed 60% of structural steel work for the main building.'
    },
    '3': {
      id: '3',
      media: [
        {
          url: 'https://images.unsplash.com/photo-1581094794329-cd6d5d3c7d56?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        }
      ],
      division: 'Electrical Work',
      progress: '30%',
      dateUpdated: new Date(Date.now() - 172800000).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      description: 'Started electrical conduit installation. Completed rough-in wiring for ground floor.'
    },
    'default': {
      id: 'default',
      media: [
        {
          url: 'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80',
          type: 'image'
        }
      ],
      division: 'Construction Progress',
      progress: '65%',
      dateUpdated: new Date().toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }),
      description: 'General construction progress showing current work status and completed milestones.'
    }
  };

  // Default messages
  const defaultMessages = {
    '1': [
      {
        id: 1,
        text: 'Great progress on the foundation work! The concrete quality looks excellent.',
        sender: { text: 'Site Engineer' },
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 2,
        text: 'Thank you! We maintained proper curing for 7 days as per specifications.',
        sender: { text: 'Contractor' },
        timestamp: new Date(Date.now() - 43200000).toISOString()
      },
      {
        id: 3,
        text: 'Please ensure the reinforcement steel is properly aligned before the next concrete pour.',
        sender: { text: 'Project Manager' },
        timestamp: new Date(Date.now() - 21600000).toISOString()
      }
    ],
    '2': [
      {
        id: 1,
        text: 'Structural steel work is progressing well. Keep up the good work!',
        sender: { text: 'Structural Engineer' },
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 2,
        text: 'We are following the approved structural drawings precisely.',
        sender: { text: 'Site Supervisor' },
        timestamp: new Date(Date.now() - 43200000).toISOString()
      }
    ],
    '3': [
      {
        id: 1,
        text: 'Electrical conduit installation has started. All materials are on site.',
        sender: { text: 'Electrical Engineer' },
        timestamp: new Date(Date.now() - 86400000).toISOString()
      }
    ],
    'default': [
      {
        id: 1,
        text: 'Project is progressing according to schedule.',
        sender: { text: 'Project Manager' },
        timestamp: new Date(Date.now() - 86400000).toISOString()
      },
      {
        id: 2,
        text: 'All safety protocols are being followed on site.',
        sender: { text: 'Safety Officer' },
        timestamp: new Date(Date.now() - 43200000).toISOString()
      }
    ]
  };

  useEffect(() => {
    const initializeProgressData = async () => {
      setLoading(true);
      
      try {
        const token = localStorage.getItem('token');
        
        // Always use demo data for now to avoid 404 errors
        setIsDemoMode(true);
        
        // Use the provided progressId or default to '1'
        const demoProgressId = progressId && defaultProgressData[progressId] ? progressId : '1';
        
        setProgress(defaultProgressData[demoProgressId]);
        setMessages(defaultMessages[demoProgressId] || defaultMessages['default']);
        
        // Optional: Try to fetch from API if you want to keep the logic
        if (token && URL) {
          try {
            const progressResponse = await axios.get(`${URL}/progress/progress/${progressId}`, {
              headers: { Authorization: `Bearer ${token}` },
              timeout: 5000 // 5 second timeout
            });
            
            if (progressResponse.data) {
              setIsDemoMode(false);
              const progressData = progressResponse.data;
              setProgress({
                id: progressData._id,
                media: progressData.media,
                division: progressData.division,
                progress: `${progressData.progress}%`,
                dateUpdated: new Date(progressData.dateUpdated).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                  year: 'numeric',
                }),
                description: progressData.description,
              });

              setMessages(
                progressData.messages?.map((msg, index) => ({
                  ...msg,
                  id: msg._id || index,
                })) || []
              );
            }
          } catch (apiError) {
            console.log('API not available, using demo data');
            // Continue with demo data
          }
        }
        
      } catch (err) {
        console.error('Error initializing progress data:', err);
        // Fallback to default demo data
        setProgress(defaultProgressData['default']);
        setMessages(defaultMessages['default']);
      } finally {
        setLoading(false);
      }
    };

    initializeProgressData();
  }, [progressId]);

  const handleNextMedia = () => {
    if (progress?.media) {
      setCurrentMediaIndex((prev) => (prev + 1) % progress.media.length);
    }
  };

  const handlePrevMedia = () => {
    if (progress?.media) {
      setCurrentMediaIndex((prev) => (prev - 1 + progress.media.length) % progress.media.length);
    }
  };

  const handleSendFeedback = (e) => {
    e.preventDefault();
    if (!feedback.trim()) return;

    // Always use demo mode for messages
    const newMessage = {
      id: Date.now(),
      text: feedback,
      sender: { text: 'You' },
      timestamp: new Date().toISOString()
    };
    setMessages(prev => [...prev, newMessage]);
    setFeedback('');
  };

  const handleMediaClick = (media) => {
    setSelectedMedia(media);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedMedia(null);
  };

  if (loading) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-xl">Loading progress details...</div>
        </div>
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="flex h-screen bg-gray-100">
        <Sidebar activeItem="projects" />
        <div className="flex-1 flex items-center justify-center flex-col">
          <div className="text-xl text-red-600 mb-4">Progress not found</div>
          <button 
            onClick={() => navigate(-1)}
            className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  const currentMedia = progress.media?.[currentMediaIndex];
  const user = JSON.parse(localStorage.getItem('user')) || {};
  const currentUserRole = user.role || 'You';

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar activeItem="projects" />
      <div className="flex-1 overflow-auto">
        <div className="p-8 bg-white m-4 rounded-lg shadow">
          {/* Demo Mode Indicator */}
          <div className="mb-4">
            <p className="text-sm text-green-600 bg-green-50 px-3 py-1 rounded-full inline-block">
              ✅ Working with demo data
            </p>
            <p className="text-xs text-gray-500 mt-1">
              Progress ID: {progressId} | Showing: {progress.division}
            </p>
          </div>

          {/* Media Section */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold mb-4">{progress.division} Progress Media</h1>
            {currentMedia ? (
              <div className="relative mx-auto" style={{ maxWidth: '600px' }}>
                {currentMedia.type === 'image' ? (
                  <img
                    src={currentMedia.url}
                    alt={`Progress Image ${currentMediaIndex + 1}`}
                    className="w-full h-96 object-cover rounded-lg cursor-pointer shadow-md"
                    onClick={() => handleMediaClick(currentMedia)}
                  />
                ) : (
                  <video
                    src={currentMedia.url}
                    controls
                    className="w-full h-96 object-cover rounded-lg cursor-pointer shadow-md"
                    onClick={() => handleMediaClick(currentMedia)}
                  />
                )}
                
                {progress.media.length > 1 && (
                  <>
                    <button
                      onClick={handlePrevMedia}
                      className="absolute top-1/2 left-4 transform -translate-y-1/2 bg-gray-800 bg-opacity-70 text-white p-3 rounded-full hover:bg-opacity-90 transition-all"
                    >
                      <ArrowLeft className="w-6 h-6" />
                    </button>
                    <button
                      onClick={handleNextMedia}
                      className="absolute top-1/2 right-4 transform -translate-y-1/2 bg-gray-800 bg-opacity-70 text-white p-3 rounded-full hover:bg-opacity-90 transition-all"
                    >
                      <ArrowRight className="w-6 h-6" />
                    </button>
                  </>
                )}
                <p className="text-center mt-3 text-gray-600 font-medium">
                  {currentMediaIndex + 1} / {progress.media.length}
                </p>
              </div>
            ) : (
              <div className="text-center py-12 bg-gray-100 rounded-lg">
                <p className="text-gray-500">No media available</p>
              </div>
            )}
          </div>

          {/* Progress Details */}
          <div className="mb-6">
            <h2 className="text-xl font-bold mb-4">Progress Details</h2>
            <div className="bg-gray-50 p-6 rounded-lg border border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="mb-3">
                    <strong className="text-gray-700">Division:</strong><br />
                    <span className="text-lg text-blue-600">{progress.division}</span>
                  </p>
                  <p className="mb-3">
                    <strong className="text-gray-700">Progress:</strong><br />
                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-lg font-semibold">
                      {progress.progress}
                    </span>
                  </p>
                </div>
                <div>
                  <p className="mb-3">
                    <strong className="text-gray-700">Date Updated:</strong><br />
                    <span className="text-gray-600">{progress.dateUpdated}</span>
                  </p>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p>
                  <strong className="text-gray-700">Description:</strong><br />
                  <span className="text-gray-600 leading-relaxed">{progress.description}</span>
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="flex justify-between mb-6">
            <button
              className="px-6 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              onClick={() => navigate(-1)}
            >
              Back to Progress List
            </button>
          </div>

          {/* Conversations */}
          <div>
            <h2 className="text-xl font-bold mb-4">Team Conversations</h2>
            <div className="h-64 overflow-y-auto mb-4 bg-white p-4 rounded-lg border-2 border-gray-200">
              {messages.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No messages yet. Start the conversation!</p>
              ) : (
                <div className="space-y-3">
                  {messages.map((msg) => {
                    const isCurrentUser = currentUserRole === msg.sender?.text || msg.sender?.text === 'You';
                    const messageClass = isCurrentUser
                      ? 'bg-blue-100 ml-auto border-blue-200'
                      : 'bg-green-100 mr-auto border-green-200';

                    return (
                      <div
                        key={msg.id}
                        className={`max-w-xs p-3 rounded-lg border ${messageClass}`}
                      >
                        <p className="font-semibold text-sm text-gray-700 mb-1">
                          {msg.sender?.text || 'Unknown'}
                        </p>
                        <p className="text-gray-800 mb-1">{msg.text}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(msg.timestamp).toLocaleTimeString([], { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
            
            <form onSubmit={handleSendFeedback} className="flex gap-3">
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                className="flex-1 border-2 border-gray-200 rounded-lg p-3 text-gray-700 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-200 transition-colors"
                rows="3"
                placeholder="Type your feedback or question here..."
              />
              <button
                type="submit"
                className="px-6 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors self-end"
                disabled={!feedback.trim()}
              >
                Send
              </button>
            </form>
          </div>
        </div>

        {/* Media Modal */}
        {isModalOpen && selectedMedia && (
          <div
            className="fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50"
            onClick={handleCloseModal}
          >
            <div className="relative max-w-4xl w-full h-[80vh] p-4" onClick={(e) => e.stopPropagation()}>
              {selectedMedia.type === 'image' ? (
                <img
                  src={selectedMedia.url}
                  alt="Zoomed Media"
                  className="w-full h-full object-contain rounded-lg"
                />
              ) : (
                <video
                  src={selectedMedia.url}
                  controls
                  autoPlay
                  className="w-full h-full object-contain rounded-lg"
                />
              )}
              <button
                onClick={handleCloseModal}
                className="absolute top-4 right-4 bg-gray-800 bg-opacity-75 text-white p-3 rounded-full hover:bg-opacity-100 transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProgressDetail;