import React, { useState, useEffect } from 'react';
import {
  DndContext,
  closestCorners,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import Column from './Column';
import TaskCard from './TaskCard';
import { Plus, Filter, Users } from 'lucide-react';
import api from '../api/axios';

const COLUMNS = [
  { id: 'BACKLOG', title: 'Backlog', color: 'bg-gray-100' },
  { id: 'TODO', title: 'To Do', color: 'bg-blue-50' },
  { id: 'IN_PROGRESS', title: 'In Progress', color: 'bg-yellow-50' },
  { id: 'REVIEW', title: 'Review', color: 'bg-purple-50' },
  { id: 'TESTING', title: 'Testing', color: 'bg-indigo-50' },
  { id: 'DONE', title: 'Done', color: 'bg-green-50' },
  { id: 'BLOCKED', title: 'Blocked', color: 'bg-red-50' },
  { id: 'CANCELLED', title: 'Cancelled', color: 'bg-gray-200' },
];

const Board = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTask, setActiveTask] = useState(null);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState(null);
  const [users, setUsers] = useState([]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 8,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  useEffect(() => {
    fetchTasks();
    fetchUsers();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks');
      setTasks(response.data);
    } catch (error) {
      console.error('Error fetching tasks:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const response = await api.get('/users');
      setUsers(response.data);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleDragStart = (event) => {
    const { active } = event;
    const task = tasks.find((t) => t.id.toString() === active.id);
    setActiveTask(task);
  };

  const handleDragEnd = async (event) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id;
    const overId = over.id;

    if (activeId === overId) return;

    const activeTask = tasks.find((t) => t.id.toString() === activeId);
    if (!activeTask) return;

    const oldStatus = activeTask.status;
    
    // Check if overId is a column ID (dropping on empty column)
    const isColumnDrop = COLUMNS.some(col => col.id === overId);
    let newStatus, newPosition;

    if (isColumnDrop) {
      // Dropping on a column
      newStatus = overId;
      // Position will be last in the column
      const columnTasks = tasks.filter(t => t.status === newStatus);
      newPosition = columnTasks.length;
    } else {
      // Dropping on a task
      const overTask = tasks.find((t) => t.id.toString() === overId);
      if (!overTask) return;
      
      newStatus = overTask.status;
      // Find position within the column
      newPosition = tasks
        .filter((t) => t.status === newStatus)
        .findIndex((t) => t.id.toString() === overId);
    }

    try {
      await api.put(`/tasks/${activeId}/move`, {
        newStatus: oldStatus !== newStatus ? newStatus : null,
        newPosition: newPosition >= 0 ? newPosition : 0,
      });
      
      // Update local state
      const updatedTasks = tasks.map((task) => {
        if (task.id.toString() === activeId) {
          return {
            ...task,
            status: newStatus,
            position: newPosition,
          };
        }
        return task;
      });
      
      // Reorder tasks based on new positions
      const reorderedTasks = updatedTasks.sort((a, b) => {
        if (a.status === b.status) {
          return a.position - b.position;
        }
        return COLUMNS.findIndex((c) => c.id === a.status) -
               COLUMNS.findIndex((c) => c.id === b.status);
      });
      
      setTasks(reorderedTasks);
    } catch (error) {
      console.error('Error moving task:', error);
      fetchTasks(); // Refresh on error
    }
  };

  const handleDragOver = (event) => {
    const { active, over } = event;
    
    if (!over) return;
    
    const activeId = active.id;
    const overId = over.id;
    
    if (activeId === overId) return;
    
    const activeTask = tasks.find((t) => t.id.toString() === activeId);
    if (!activeTask) return;
    
    // Check if overId is a column ID
    const isColumnDrop = COLUMNS.some(col => col.id === overId);
    let newStatus;
    
    if (isColumnDrop) {
      // Dragging over a column
      newStatus = overId;
    } else {
      // Dragging over a task
      const overTask = tasks.find((t) => t.id.toString() === overId);
      if (!overTask) return;
      newStatus = overTask.status;
    }
    
    // If dragging over a different column
    if (activeTask.status !== newStatus) {
      const updatedTasks = tasks.map((task) => {
        if (task.id.toString() === activeId) {
          return { ...task, status: newStatus };
        }
        return task;
      });
      
      setTasks(updatedTasks);
    }
  };

  const handleCreateTask = async (taskData) => {
    try {
      const response = await api.post('/tasks', taskData);
      setTasks([...tasks, response.data]);
      setShowCreateModal(false);
    } catch (error) {
      console.error('Error creating task:', error);
    }
  };

  const handleAssignTask = async (taskId, userId) => {
    try {
      const params = {};
      if (userId !== null && userId !== undefined) {
        params.userId = userId;
      }
      
      await api.put(`/tasks/${taskId}/assign`, {}, { params });
      
      setTasks(tasks.map(task =>
        task.id === taskId
          ? { ...task, assignee: users.find(u => u.id === userId) }
          : task
      ));
      setShowAssignModal(false);
    } catch (error) {
      console.error('Error assigning task:', error);
    }
  };

  const getTasksByColumn = (columnId) => {
    return tasks
      .filter((task) => task.status === columnId)
      .sort((a, b) => a.position - b.position);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-lg">Loading board...</div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="mb-8">
        <div className="flex justify-between items-center mb-4">
          <h1 className="text-3xl font-bold text-gray-800">Kanban Board</h1>
          <div className="flex gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus size={20} />
              Create Task
            </button>
            <button className="flex items-center gap-2 border border-gray-300 px-4 py-2 rounded-lg hover:bg-gray-50 transition">
              <Filter size={20} />
              Filter
            </button>
          </div>
        </div>
        <div className="text-gray-600">
          Drag and drop tasks between columns to update their status
        </div>
      </div>

      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragOver={handleDragOver}
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4">
          {COLUMNS.map((column) => (
            <Column
              key={column.id}
              id={column.id}
              title={column.title}
              color={column.color}
              tasks={getTasksByColumn(column.id)}
              onTaskClick={(task) => {
                setSelectedTask(task);
                setShowAssignModal(true);
              }}
            />
          ))}
        </div>

        <DragOverlay>
          {activeTask && (
            <TaskCard
              task={activeTask}
              isDragging
              onClick={() => {}}
            />
          )}
        </DragOverlay>
      </DndContext>

      {/* Create Task Modal */}
      {showCreateModal && (
        <CreateTaskModal
          onClose={() => setShowCreateModal(false)}
          onSubmit={handleCreateTask}
          users={users}
        />
      )}

      {/* Assign Task Modal */}
      {showAssignModal && selectedTask && (
        <AssignTaskModal
          task={selectedTask}
          users={users}
          onClose={() => {
            setShowAssignModal(false);
            setSelectedTask(null);
          }}
          onAssign={handleAssignTask}
        />
      )}
    </div>
  );
};

// Modal Components
const CreateTaskModal = ({ onClose, onSubmit, users }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    status: 'TODO',
    assigneeId: null,
    priority: 'MEDIUM',
    estimatedHours: 0,
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Create New Task</h2>
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <input
                type="text"
                required
                className="w-full border rounded-lg px-3 py-2"
                value={formData.title}
                onChange={(e) => setFormData({...formData, title: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <textarea
                className="w-full border rounded-lg px-3 py-2"
                rows="3"
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <select
                className="w-full border rounded-lg px-3 py-2"
                value={formData.status}
                onChange={(e) => setFormData({...formData, status: e.target.value})}
              >
                {COLUMNS.map(col => (
                  <option key={col.id} value={col.id}>{col.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Assignee</label>
              <select
                className="w-full border rounded-lg px-3 py-2"
                value={formData.assigneeId || ''}
                onChange={(e) => setFormData({...formData, assigneeId: e.target.value || null})}
              >
                <option value="">Unassigned</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>{user.email}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
            >
              Create
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

const AssignTaskModal = ({ task, users, onClose, onAssign }) => {
  const [selectedUserId, setSelectedUserId] = useState(task.assignee?.id || '');

  const handleAssign = () => {
    onAssign(task.id, selectedUserId || null);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-xl font-bold mb-4">Assign Task</h2>
        <div className="mb-4">
          <div className="font-medium">{task.title}</div>
          <div className="text-sm text-gray-600">Current status: {task.status}</div>
        </div>
        <div className="mb-6">
          <label className="block text-sm font-medium mb-2">Assign to</label>
          <select
            className="w-full border rounded-lg px-3 py-2"
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
          >
            <option value="">Unassigned</option>
            {users.map(user => (
              <option key={user.id} value={user.id}>{user.email}</option>
            ))}
          </select>
        </div>
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 border rounded-lg hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            onClick={handleAssign}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Assign
          </button>
        </div>
      </div>
    </div>
  );
};

export default Board;