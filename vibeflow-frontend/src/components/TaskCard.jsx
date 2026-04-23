import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { 
  Clock, 
  User, 
  AlertCircle, 
  CheckCircle, 
  MoreVertical,
  Flag
} from 'lucide-react';

const TaskCard = ({ task, onClick, isDragging = false }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isSortableDragging,
  } = useSortable({
    id: task.id.toString(),
    disabled: isDragging,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return 'bg-red-100 text-red-800';
      case 'MEDIUM': return 'bg-yellow-100 text-yellow-800';
      case 'LOW': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'DONE': return <CheckCircle size={14} className="text-green-600" />;
      case 'BLOCKED': return <AlertCircle size={14} className="text-red-600" />;
      default: return <Clock size={14} className="text-blue-600" />;
    }
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`bg-white rounded-lg border border-gray-200 p-4 cursor-pointer hover:shadow-md transition-shadow ${
        isSortableDragging ? 'opacity-50 shadow-lg' : ''
      } ${isDragging ? 'shadow-xl rotate-2' : ''}`}
      onClick={onClick}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-gray-500">#{task.id}</span>
          <span className={`text-xs px-2 py-1 rounded-full ${getPriorityColor(task.priority)}`}>
            {task.priority}
          </span>
        </div>
        <button className="text-gray-400 hover:text-gray-600">
          <MoreVertical size={16} />
        </button>
      </div>

      <h4 className="font-medium text-gray-800 mb-2 line-clamp-2">
        {task.title}
      </h4>
      
      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between mt-4">
        <div className="flex items-center gap-3">
          {task.assignee ? (
            <div className="flex items-center gap-1">
              <User size={14} className="text-gray-500" />
              <span className="text-xs text-gray-700">
                {task.assignee.email.split('@')[0]}
              </span>
            </div>
          ) : (
            <div className="text-xs text-gray-400">Unassigned</div>
          )}
          
          {task.estimatedHours > 0 && (
            <div className="flex items-center gap-1">
              <Clock size={14} className="text-gray-500" />
              <span className="text-xs text-gray-700">{task.estimatedHours}h</span>
            </div>
          )}
        </div>
        
        <div className="flex items-center gap-1">
          {getStatusIcon(task.status)}
          <span className="text-xs text-gray-600">{task.status}</span>
        </div>
      </div>

      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {task.tags.map((tag, index) => (
            <span
              key={index}
              className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-100">
        <div className="text-xs text-gray-500">
          Created: {new Date(task.createdAt).toLocaleDateString()}
        </div>
        {task.dueDate && (
          <div className={`text-xs px-2 py-1 rounded ${
            new Date(task.dueDate) < new Date() 
              ? 'bg-red-50 text-red-700' 
              : 'bg-blue-50 text-blue-700'
          }`}>
            Due: {new Date(task.dueDate).toLocaleDateString()}
          </div>
        )}
      </div>
    </div>
  );
};

export default TaskCard;