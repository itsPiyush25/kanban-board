import React, { useState, useEffect } from 'react';
import { BarChart3, PieChart, Calendar, Download, Filter, Users, Clock, X } from 'lucide-react';
import api from '../api/axios';

const Reports = () => {
  const [timeReports, setTimeReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
    end: new Date().toISOString().split('T')[0],
  });
  const [selectedUser, setSelectedUser] = useState('all');
  const [users, setUsers] = useState([]);
  const [summary, setSummary] = useState({
    totalHours: 0,
    averagePerDay: 0,
    tasksCount: 0,
    usersCount: 0,
  });
  const [showLogsModal, setShowLogsModal] = useState(false);
  const [selectedReport, setSelectedReport] = useState(null);

  useEffect(() => {
    fetchUsers();
    fetchReports();
  }, [dateRange, selectedUser]);

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const fetchReports = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams({
        startDate: dateRange.start,
        endDate: dateRange.end,
      });
      
      if (selectedUser !== 'all') {
        params.append('userId', selectedUser);
      }
      
      const response = await api.get(`/reports/time?${params}`);
      // Backend returns { tasks: [...], grandTotal: ... }
      const backendTasks = response.data.tasks || [];
      // Transform backend tasks to frontend report format
      const reports = backendTasks.map(task => ({
        userId: task.assigneeEmail, // placeholder, no userId available
        userEmail: task.assigneeEmail,
        taskId: task.taskId,
        taskTitle: task.title,
        taskStatus: task.status,
        totalHours: task.totalHours,
        workLogs: task.workLogs || [], // work logs now provided by backend
      }));
      setTimeReports(reports);
      
      // Calculate summary
      const totalHours = reports.reduce((sum, report) => sum + report.totalHours, 0);
      const daysDiff = Math.ceil((new Date(dateRange.end) - new Date(dateRange.start)) / (1000 * 60 * 60 * 24)) + 1;
      
      setSummary({
        totalHours,
        averagePerDay: totalHours / Math.max(daysDiff, 1),
        tasksCount: reports.length,
        usersCount: new Set(reports.map(r => r.userEmail)).size,
      });
    } catch (error) {
      console.error('Error fetching reports:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleViewLogs = (report) => {
    setSelectedReport(report);
    setShowLogsModal(true);
  };

  const closeLogsModal = () => {
    setShowLogsModal(false);
    setSelectedReport(null);
  };

  const handleExport = () => {
    // Simple CSV export
    const headers = ['User', 'Task', 'Date', 'Hours', 'Description'];
    const csvData = timeReports.flatMap(report => {
      // If work logs exist, export each log entry
      if (report.workLogs && report.workLogs.length > 0) {
        return report.workLogs.map(log => [
          report.userEmail,
          report.taskTitle,
          new Date(log.date).toLocaleDateString(),
          log.hours.toFixed(2),
          log.description
        ]);
      } else {
        // Otherwise export aggregated task data
        return [[
          report.userEmail,
          report.taskTitle,
          dateRange.start, // use start date as placeholder
          report.totalHours.toFixed(2),
          'Aggregated task total'
        ]];
      }
    });
    
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.join(','))
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `time-report-${dateRange.start}-to-${dateRange.end}.csv`;
    a.click();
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

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">Time Reports</h1>
              <p className="text-gray-600">Track and analyze work time across tasks and users</p>
            </div>
            <button
              onClick={handleExport}
              className="flex items-center gap-2 bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
            >
              <Download size={20} />
              Export CSV
            </button>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg border border-gray-200 p-4 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Calendar size={14} className="inline mr-1" />
                  Start Date
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  value={dateRange.start}
                  onChange={(e) => setDateRange({...dateRange, start: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Calendar size={14} className="inline mr-1" />
                  End Date
                </label>
                <input
                  type="date"
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  value={dateRange.end}
                  onChange={(e) => setDateRange({...dateRange, end: e.target.value})}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">
                  <Users size={14} className="inline mr-1" />
                  User
                </label>
                <select
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  value={selectedUser}
                  onChange={(e) => setSelectedUser(e.target.value)}
                >
                  <option value="all">All Users</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.email}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={fetchReports}
                className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
              >
                <Filter size={18} />
                Apply Filters
              </button>
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600">Total Hours</div>
                <div className="text-3xl font-bold text-gray-800">
                  {formatHours(summary.totalHours)}
                </div>
              </div>
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock size={24} className="text-blue-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600">Average Per Day</div>
                <div className="text-3xl font-bold text-gray-800">
                  {formatHours(summary.averagePerDay)}
                </div>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <BarChart3 size={24} className="text-green-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600">Tasks Tracked</div>
                <div className="text-3xl font-bold text-gray-800">
                  {summary.tasksCount}
                </div>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <PieChart size={24} className="text-purple-600" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-600">Active Users</div>
                <div className="text-3xl font-bold text-gray-800">
                  {summary.usersCount}
                </div>
              </div>
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <Users size={24} className="text-yellow-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Reports Table */}
        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-bold text-gray-800">Detailed Time Report</h2>
            <p className="text-gray-600">
              {dateRange.start} to {dateRange.end} • {selectedUser === 'all' ? 'All Users' : users.find(u => u.id == selectedUser)?.email}
            </p>
          </div>

          {loading ? (
            <div className="p-12 text-center">
              <div className="text-lg">Loading reports...</div>
            </div>
          ) : timeReports.length === 0 ? (
            <div className="p-12 text-center">
              <BarChart3 size={48} className="mx-auto text-gray-300 mb-4" />
              <h3 className="text-lg font-medium text-gray-700 mb-2">No Data Found</h3>
              <p className="text-gray-500">No time logs found for the selected period and filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">User</th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Task</th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Total Hours</th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Logs Count</th>
                    <th className="text-left py-3 px-6 text-sm font-medium text-gray-700">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {timeReports.map((report) => (
                    <tr key={`${report.userId}-${report.taskId}`} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Users size={18} className="text-blue-600" />
                          </div>
                          <div>
                            <div className="font-medium">{report.userEmail}</div>
                            <div className="text-sm text-gray-500">ID: {report.userId}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="font-medium">{report.taskTitle}</div>
                        <div className="text-sm text-gray-500">#{report.taskId}</div>
                      </td>
                      <td className="py-4 px-6">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          report.taskStatus === 'DONE' ? 'bg-green-100 text-green-800' :
                          report.taskStatus === 'IN_PROGRESS' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {report.taskStatus}
                        </span>
                      </td>
                      <td className="py-4 px-6">
                        <div className="flex items-center gap-2">
                          <Clock size={16} className="text-blue-600" />
                          <span className="font-bold text-lg">{formatHours(report.totalHours)}</span>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <div className="text-center">
                          <div className="font-medium">{report.workLogs?.length || 0}</div>
                          <div className="text-sm text-gray-500">entries</div>
                        </div>
                      </td>
                      <td className="py-4 px-6">
                        <button
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium"
                          onClick={() => handleViewLogs(report)}
                        >
                          View Logs
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {timeReports.length > 0 && (
            <div className="p-6 border-t border-gray-200">
              <div className="flex justify-between items-center">
                <div className="text-sm text-gray-600">
                  Showing {timeReports.length} task reports
                </div>
                <div className="text-sm text-gray-800 font-medium">
                  Grand Total: <span className="text-blue-700">{formatHours(summary.totalHours)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Chart Placeholder */}
        <div className="mt-8 bg-white rounded-lg border border-gray-200 p-6">
          <h3 className="text-lg font-medium mb-4">Time Distribution</h3>
          <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-center">
              <BarChart3 size={48} className="mx-auto text-gray-300 mb-3" />
              <p className="text-gray-500">Chart visualization would be implemented with a charting library</p>
              <p className="text-sm text-gray-400 mt-1">(e.g., Chart.js, Recharts, or D3.js)</p>
            </div>
          </div>
        </div>

        {/* View Logs Modal */}
        {showLogsModal && selectedReport && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden">
              <div className="flex justify-between items-center p-6 border-b border-gray-200">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">Work Logs for {selectedReport.taskTitle}</h3>
                  <p className="text-gray-600">Task #{selectedReport.taskId} • {selectedReport.userEmail}</p>
                </div>
                <button
                  onClick={closeLogsModal}
                  className="text-gray-500 hover:text-gray-700"
                >
                  <X size={24} />
                </button>
              </div>
              
              <div className="p-6 overflow-y-auto max-h-[60vh]">
                {selectedReport.workLogs && selectedReport.workLogs.length > 0 ? (
                  <div className="space-y-4">
                    {selectedReport.workLogs.map((log, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50">
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h4 className="font-medium text-gray-800">
                              {new Date(log.date).toLocaleDateString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                              })}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">{log.description || 'No description'}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock size={16} className="text-blue-600" />
                            <span className="font-bold text-lg">{formatHours(log.hours)}</span>
                          </div>
                        </div>
                        <div className="text-sm text-gray-500">
                          Logged on {new Date(log.date).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12">
                    <Clock size={48} className="mx-auto text-gray-300 mb-4" />
                    <h4 className="text-lg font-medium text-gray-700 mb-2">No Work Logs Found</h4>
                    <p className="text-gray-500">No time entries recorded for this task in the selected period.</p>
                  </div>
                )}
              </div>
              
              <div className="p-6 border-t border-gray-200 flex justify-between items-center">
                <div>
                  <div className="text-sm text-gray-600">Total Hours for Task</div>
                  <div className="text-2xl font-bold text-blue-700">{formatHours(selectedReport.totalHours)}</div>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={closeLogsModal}
                    className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
                  >
                    Close
                  </button>
                  <button
                    onClick={() => {
                      // Export logs for this specific task
                      const headers = ['Date', 'Hours', 'Description'];
                      const csvData = selectedReport.workLogs && selectedReport.workLogs.length > 0
                        ? selectedReport.workLogs.map(log => [
                            new Date(log.date).toLocaleDateString(),
                            log.hours.toFixed(2),
                            log.description || ''
                          ])
                        : [[
                            'No logs available',
                            '0',
                            ''
                          ]];
                      
                      const csvContent = [
                        headers.join(','),
                        ...csvData.map(row => row.join(','))
                      ].join('\n');
                      
                      const blob = new Blob([csvContent], { type: 'text/csv' });
                      const url = window.URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `task-${selectedReport.taskId}-logs.csv`;
                      a.click();
                    }}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                  >
                    Export Logs
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Reports;