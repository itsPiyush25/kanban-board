import React from 'react';
import {
  useDroppable,
} from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import TaskCard from './TaskCard';
import { Plus } from 'lucide-react';

const Column = ({ id, title, color, tasks, onTaskClick }) => {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });

  const taskCount = tasks.length;

  return (
    <div
      ref={setNodeRef}
      className={`rounded-lg border ${color} p-4 min-h-[500px] transition-all ${
        isOver ? 'ring-2 ring-blue-400 ring-inset' : ''
      }`}
    >
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2">
          <h3 className="font-bold text-gray-800">{title}</h3>
          <span className="bg-white text-gray-600 text-xs font-medium px-2 py-1 rounded-full">
            {taskCount}
          </span>
        </div>
        <button
          className="text-gray-500 hover:text-gray-700"
          onClick={() => {/* TODO: Add task to this column */}}
          title="Add task"
        >
          <Plus size={18} />
        </button>
      </div>

      <SortableContext
        items={tasks.map(task => task.id.toString())}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-3">
          {tasks.map((task) => (
            <TaskCard
              key={task.id}
              task={task}
              onClick={() => onTaskClick(task)}
            />
          ))}
          
          {tasks.length === 0 && (
            <div className="text-center py-8 text-gray-400 border-2 border-dashed border-gray-300 rounded-lg">
              <div>No tasks</div>
              <div className="text-sm mt-1">Drag tasks here</div>
            </div>
          )}
        </div>
      </SortableContext>
    </div>
  );
};

export default Column;