import React, { useState, useEffect } from 'react';
import { Users, Clock, Search, Filter } from 'lucide-react';
import api from '../api/axios';

const AssignmentHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedTaskId, setSelectedTaskId] = useState('');
  const [tasks, setTasks] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchTasks();
  }, []);

  useEffect(() => {
    if (selectedTaskId) {
      fetchHistory(selectedTaskId);
    } else {
      setHistory([]);
    }
  }, [selectedTaskId]);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    }
  };

  const fetchHistory = async (taskId) => {
    setLoading(true);
    try {
      const response = await api.get(`/tasks/${taskId}/history`);
      setHistory(response.data);
    } catch (error) {
      console.error('Error fetching history:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHistory = history.filter((item) => {
    if (!searchTerm) return true;
    
    const searchLower = searchTerm.toLowerCase();
    return (
      (item.oldAssigneeEmail && item.oldAssigneeEmail.toLowerCase().includes(searchLower)) ||
      (item.newAssigneeEmail && item.newAssigneeEmail.toLowerCase().includes(searchLower)) ||
      (item.changedByEmail && item.changedByEmail.toLowerCase().includes(searchLower))
    );
  });

  const getTaskTitle = (taskId) => {
    const task = tasks.find(t => t.id === taskId);
    return task ? task.title : `Task #${taskId}`;
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-bold text-gray-800">Assignment History</h2>
          <p className="text-gray-600">Track who assigned tasks to whom and when</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search by assignee..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg w-64"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="border border-gray-300 rounded-lg px-4 py-2"
            value={selectedTaskId}
            onChange={(e) => setSelectedTaskId(e.target.value)}
          >
            <option value="">Select a task...</option>
            {tasks.map((task) => (
              <option key={task.id} value={task.id}>
                #{task.id} - {task.title}
              </option>
            ))}
          </select>
        </div>
      </div>

      {!selectedTaskId ? (
        <div className="text-center py-12">
          <Users size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">Select a Task</h3>
          <p className="text-gray-500">Choose a task from the dropdown to view its assignment history</p>
        </div>
      ) : loading ? (
        <div className="text-center py-12">
          <div className="text-lg">Loading history...</div>
        </div>
      ) : filteredHistory.length === 0 ? (
        <div className="text-center py-12">
          <Clock size={48} className="mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-700 mb-2">No History Found</h3>
          <p className="text-gray-500">This task has no assignment history yet</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Task</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">From</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">To</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Changed By</th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Date & Time</th>
              </tr>
            </thead>
            <tbody>
              {filteredHistory.map((item) => (
                <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-800">
                      {getTaskTitle(item.taskId)}
                    </div>
                    <div className="text-sm text-gray-500">ID: {item.taskId}</div>
                  </td>
                  <td className="py-3 px-4">
                    {item.oldAssigneeEmail ? (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center">
                          <Users size={14} className="text-gray-600" />
                        </div>
                        <div>
                          <div className="font-medium">{item.oldAssigneeEmail}</div>
                          <div className="text-xs text-gray-500">Previous</div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-gray-400 italic">Unassigned</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {item.newAssigneeEmail ? (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
                          <Users size={14} className="text-blue-600" />
                        </div>
                        <div>
                          <div className="font-medium">{item.newAssigneeEmail}</div>
                          <div className="text-xs text-gray-500">New</div>
                        </div>
                      </div>
                    ) : (
                      <div className="text-gray-400 italic">Unassigned</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    {item.changedByEmail ? (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                          <Users size={14} className="text-green-600" />
                        </div>
                        <div className="font-medium">{item.changedByEmail}</div>
                      </div>
                    ) : (
                      <div className="text-gray-400">System</div>
                    )}
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-gray-400" />
                      <div>
                        <div className="font-medium">
                          {new Date(item.changedAt).toLocaleDateString()}
                        </div>
                        <div className="text-xs text-gray-500">
                          {new Date(item.changedAt).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedTaskId && filteredHistory.length > 0 && (
        <div className="mt-6 pt-6 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              Showing {filteredHistory.length} of {history.length} assignment records
            </div>
            <div className="flex items-center gap-2">
              <button className="px-3 py-1 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
                <Filter size={14} className="inline mr-1" />
                Export
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AssignmentHistory;