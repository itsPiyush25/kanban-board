import React, { useState, useEffect } from 'react';
import { X, Clock, Calendar, FileText, Save } from 'lucide-react';
import api from '../api/axios';

const WorkLogModal = ({ task, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    hours: 0,
    minutes: 0,
    description: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [existingLogs, setExistingLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [totalLogged, setTotalLogged] = useState(0);

  useEffect(() => {
    if (task) {
      fetchWorkLogs();
    }
  }, [task]);

  const fetchWorkLogs = async () => {
    try {
      const response = await api.get(`/tasks/${task.id}/worklogs`);
      setExistingLogs(response.data);
      
      // Calculate total logged time
      const total = response.data.reduce((sum, log) => sum + log.hours, 0);
      setTotalLogged(total);
    } catch (error) {
      console.error('Error fetching work logs:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const totalHours = formData.hours + (formData.minutes / 60);
      
      await api.post(`/tasks/${task.id}/worklog`, {
        hours: totalHours,
        description: formData.description,
        date: formData.date,
      });
      
      if (onSave) {
        onSave();
      }
      
      // Reset form
      setFormData({
        hours: 0,
        minutes: 0,
        description: '',
        date: new Date().toISOString().split('T')[0],
      });
      
      // Refresh logs
      fetchWorkLogs();
    } catch (error) {
      console.error('Error saving work log:', error);
      alert('Failed to save work log. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteLog = async (logId) => {
    if (!window.confirm('Are you sure you want to delete this work log?')) {
      return;
    }
    
    try {
      await api.delete(`/tasks/${task.id}/worklog/${logId}`);
      fetchWorkLogs();
    } catch (error) {
      console.error('Error deleting work log:', error);
      alert('Failed to delete work log.');
    }
  };

  const formatHours = (hours) => {
    const wholeHours = Math.floor(hours);
    const minutes = Math.round((hours - wholeHours) * 60);
    
    if (wholeHours === 0) {
      return `${minutes}m`;
    } else if (minutes === 0) {
      return `${wholeHours}h`;
    } else {
      return `${wholeHours}h ${minutes}m`;
    }
  };

  if (!task) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex justify-between items-center border-b border-gray-200 p-6">
          <div>
            <h2 className="text-xl font-bold text-gray-800">Log Work Time</h2>
            <p className="text-gray-600">
              {task.title} • Total logged: {formatHours(totalLogged)}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left column: Log form */}
            <div>
              <h3 className="text-lg font-medium mb-4 flex items-center gap-2">
                <Clock size={18} className="text-blue-600" />
                Add New Work Log
              </h3>
              
              <form onSubmit={handleSubmit}>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">
                      Time Spent
                    </label>
                    <div className="flex gap-3">
                      <div className="flex-1">
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 pl-10"
                            value={formData.hours}
                            onChange={(e) => setFormData({
                              ...formData,
                              hours: parseInt(e.target.value) || 0
                            })}
                          />
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                            h
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Hours</div>
                      </div>
                      <div className="flex-1">
                        <div className="relative">
                          <input
                            type="number"
                            min="0"
                            max="59"
                            step="5"
                            className="w-full border border-gray-300 rounded-lg px-3 py-2 pl-10"
                            value={formData.minutes}
                            onChange={(e) => setFormData({
                              ...formData,
                              minutes: parseInt(e.target.value) || 0
                            })}
                          />
                          <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500">
                            m
                          </span>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Minutes</div>
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      Total: {formatHours(formData.hours + (formData.minutes / 60))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      <Calendar size={14} className="inline mr-1" />
                      Date
                    </label>
                    <input
                      type="date"
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      value={formData.date}
                      onChange={(e) => setFormData({
                        ...formData,
                        date: e.target.value
                      })}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-1">
                      <FileText size={14} className="inline mr-1" />
                      Description
                    </label>
                    <textarea
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      rows="4"
                      placeholder="What did you work on?"
                      value={formData.description}
                      onChange={(e) => setFormData({
                        ...formData,
                        description: e.target.value
                      })}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={loading || (formData.hours === 0 && formData.minutes === 0)}
                    className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Save size={18} />
                    {loading ? 'Saving...' : 'Log Work'}
                  </button>
                </div>
              </form>
            </div>

            {/* Right column: Existing logs */}
            <div>
              <h3 className="text-lg font-medium mb-4">Previous Work Logs</h3>
              
              {existingLogs.length === 0 ? (
                <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg">
                  <Clock size={48} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No work logs yet</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {existingLogs.map((log) => (
                    <div
                      key={log.id}
                      className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-medium text-blue-700">
                              {formatHours(log.hours)}
                            </span>
                            <span className="text-sm text-gray-500">
                              on {new Date(log.date).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-gray-700">{log.description}</p>
                          <div className="text-xs text-gray-500 mt-2">
                            Logged by {log.userEmail} • {new Date(log.createdAt).toLocaleString()}
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteLog(log.id)}
                          className="text-gray-400 hover:text-red-600 text-sm"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Summary */}
              {existingLogs.length > 0 && (
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="text-sm text-gray-600">Total logged time</div>
                      <div className="text-2xl font-bold text-gray-800">
                        {formatHours(totalLogged)}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Average per log</div>
                      <div className="text-lg font-medium text-gray-800">
                        {formatHours(totalLogged / existingLogs.length)}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="border-t border-gray-200 p-6">
          <div className="flex justify-end">
            <button
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkLogModal;