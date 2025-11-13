import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import ProgressAPI from '../../utils/progressAPI';

const EnhancedProgressTracker = ({ projectId }) => {
  const [progressData, setProgressData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [timeRemaining, setTimeRemaining] = useState('');

  useEffect(() => {
    fetchProgressData();
    calculateTimeRemaining();
  }, [projectId]);

  const fetchProgressData = async () => {
    try {
      const data = await ProgressAPI.getProjectProgress(projectId);
      setProgressData(data);
    } catch (error) {
      console.error('Failed to fetch progress data:', error);
      // Fallback to calculated progress
      const calculatedData = await ProgressAPI.calculateAutoProgress(projectId);
      setProgressData(calculatedData);
    } finally {
      setLoading(false);
    }
  };

  const calculateTimeRemaining = () => {
    // Calculate days remaining based on project deadline
    const deadline = new Date('2024-12-31'); // Replace with actual project deadline
    const today = new Date();
    const diffTime = deadline - today;
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    setTimeRemaining(diffDays > 0 ? `${diffDays} days remaining` : 'Project completed');
  };

  const getProgressStatus = (progress) => {
    if (progress >= 90) return { color: 'bg-green-500', icon: CheckCircle, text: 'Almost Complete' };
    if (progress >= 70) return { color: 'bg-blue-500', icon: TrendingUp, text: 'Good Progress' };
    if (progress >= 50) return { color: 'bg-yellow-500', icon: Clock, text: 'In Progress' };
    return { color: 'bg-red-500', icon: AlertCircle, text: 'Needs Attention' };
  };

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
        <div className="h-32 bg-gray-200 rounded mb-4"></div>
      </div>
    );
  }

  const overallProgress = progressData?.overallProgress || 0;
  const status = getProgressStatus(overallProgress);
  const StatusIcon = status.icon;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
      {/* Progress Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-800">Project Progress</h3>
          <p className="text-sm text-gray-600">Real-time progress tracking</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Calendar className="w-4 h-4" />
            <span>{timeRemaining}</span>
          </div>
          <div className="flex items-center gap-2">
            <StatusIcon className={`w-5 h-5 ${status.color.replace('bg-', 'text-')}`} />
            <span className="text-sm font-medium text-gray-700">{status.text}</span>
          </div>
        </div>
      </div>

      {/* Overall Progress Bar */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm font-medium text-gray-700">Overall Progress</span>
          <span className="text-sm font-bold text-gray-900">{overallProgress}%</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div 
            className={`h-3 rounded-full transition-all duration-500 ${status.color}`}
            style={{ width: `${overallProgress}%` }}
          ></div>
        </div>
      </div>

      {/* Division Progress */}
      <div className="space-y-4">
        <h4 className="font-medium text-gray-700">Division Progress</h4>
        {progressData?.divisions?.map((division, index) => (
          <div key={index} className="flex items-center justify-between">
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className="text-sm text-gray-600">{division.name}</span>
                <span className="text-sm font-medium text-gray-900">{division.progress}%</span>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2">
                <div 
                  className="h-2 rounded-full bg-blue-500 transition-all duration-500"
                  style={{ width: `${division.progress}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Progress Metrics */}
      <div className="grid grid-cols-3 gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">{progressData?.completedTasks || 0}</div>
          <div className="text-xs text-gray-500">Tasks Done</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{progressData?.onTimeTasks || 0}</div>
          <div className="text-xs text-gray-500">On Schedule</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{progressData?.delayedTasks || 0}</div>
          <div className="text-xs text-gray-500">Delayed</div>
        </div>
      </div>
    </div>
  );
};

export default EnhancedProgressTracker;