import React, { useState, useMemo } from 'react';
import { Task } from '../types';
import { getAITaskSuggestions, TaskSuggestion } from '../services/geminiService';
import { ClipboardCheckIcon, FlagIcon, PlusCircleIcon, BrainIcon, BackArrowIcon, CheckCircleIcon, EmergencyIcon } from './Icons';

interface DailyTasksProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  userCrops: string[];
}

const priorityColors: Record<Task['priority'], { text: string; bg: string; border: string }> = {
  High: { text: 'text-red-600', bg: 'bg-red-50', border: 'border-red-500' },
  Medium: { text: 'text-yellow-600', bg: 'bg-yellow-50', border: 'border-yellow-500' },
  Low: { text: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-500' },
};

const TaskItem: React.FC<{ task: Task; onToggle: (id: string) => void; onDelete: (id: string) => void; }> = ({ task, onToggle, onDelete }) => {
  const dueDate = useMemo(() => new Date(task.dueDate + 'T00:00:00'), [task.dueDate]);
  const today = useMemo(() => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    return d;
  }, []);

  const isOverdue = !task.completed && dueDate < today;
  const isToday = !task.completed && dueDate.getTime() === today.getTime();

  const containerClasses = useMemo(() => {
    if (task.completed) {
      return 'bg-gray-50 opacity-80';
    }
    if (isOverdue) {
      return 'bg-red-50 border-l-4 border-red-500';
    }
    if (isToday) {
      return 'bg-yellow-50 border-l-4 border-yellow-500';
    }
    return 'bg-white shadow-sm border-l-4 border-transparent border border-gray-100';
  }, [task.completed, isOverdue, isToday]);

  const relativeDate = useMemo(() => {
    const diffTime = dueDate.getTime() - today.getTime();
    const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

    if (isToday) return 'Today';
    if (diffDays === 1) return 'Tomorrow';
    if (isOverdue) {
      const daysAgo = Math.abs(diffDays);
      return `${daysAgo} day${daysAgo > 1 ? 's' : ''} ago`;
    }
    if (diffDays > 1) {
      return `In ${diffDays} days`;
    }
    return dueDate.toLocaleDateString('en-CA');
  }, [dueDate, today, isToday, isOverdue]);

  return (
    <div className={`flex items-start p-3 rounded-lg transition-all ${containerClasses}`}>
      <button onClick={() => onToggle(task.id)} className="mt-1 mr-3 flex-shrink-0">
        {task.completed ? (
          <CheckCircleIcon className="w-6 h-6 text-green-500" filled />
        ) : (
          <div className="w-6 h-6 rounded-full border-2 border-gray-400 hover:border-green-500 transition-colors"></div>
        )}
      </button>
      <div className="flex-grow">
        <p className={`font-medium ${task.completed ? 'text-gray-600 line-through' : 'text-gray-800'}`}>{task.title}</p>
        <div className="flex items-center text-xs text-gray-500 mt-1 space-x-3">
          <span className="flex items-center">
            <FlagIcon className={`w-4 h-4 mr-1 ${priorityColors[task.priority].text}`} />
            {task.priority}
          </span>
          <span>Crop: {task.crop}</span>
        </div>
        <div className={`text-xs mt-1 font-semibold flex items-center ${isOverdue ? 'text-red-600' : isToday ? 'text-yellow-700' : 'text-gray-600'}`}>
          {isOverdue && <EmergencyIcon className="w-4 h-4 mr-1.5" />}
          <span>Due: {relativeDate}</span>
        </div>
      </div>
      <button onClick={() => onDelete(task.id)} className="text-gray-400 hover:text-red-500 ml-2 flex-shrink-0 text-xl font-bold">
        &times;
      </button>
    </div>
  );
};

export const DailyTasks: React.FC<DailyTasksProps> = ({ tasks, setTasks, userCrops }) => {
  const [view, setView] = useState<'list' | 'add'>('list');
  const [tab, setTab] = useState<'upcoming' | 'completed'>('upcoming');

  // Form state
  const [title, setTitle] = useState('');
  const [crop, setCrop] = useState(userCrops[0] || 'General');
  const [dueDate, setDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [priority, setPriority] = useState<Task['priority']>('Medium');

  // AI Suggestions state
  const [suggestions, setSuggestions] = useState<TaskSuggestion[]>([]);
  const [isAISuggesting, setIsAISuggesting] = useState(false);
  const [aiError, setAiError] = useState('');

  const { upcoming, completed } = useMemo(() => {
    const sortedTasks = [...tasks].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    return {
      upcoming: sortedTasks.filter(t => !t.completed),
      completed: sortedTasks.filter(t => t.completed).reverse(), // Show most recently completed first
    };
  }, [tasks]);

  const handleAddTask = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!title.trim()) return;
    const newTask: Task = {
      id: Date.now().toString(),
      title,
      crop,
      dueDate,
      priority,
      completed: false,
    };
    setTasks(prev => [...prev, newTask]);
    // Reset form
    setTitle('');
    setDueDate(new Date().toISOString().split('T')[0]);
    setPriority('Medium');
    setView('list');
  };

  const handleAddSuggestion = (suggestion: TaskSuggestion) => {
    const newTask: Task = {
      id: Date.now().toString(),
      title: suggestion.title,
      crop: 'General', // Default crop for suggestions
      dueDate: new Date().toISOString().split('T')[0], // Default to today
      priority: suggestion.priority,
      completed: false,
    };
    setTasks(prev => [...prev, newTask]);
    setSuggestions(prev => prev.filter(s => s.title !== suggestion.title));
  };

  const handleToggle = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDelete = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleGetAISuggestions = async () => {
    setIsAISuggesting(true);
    setAiError('');
    try {
      const result = await getAITaskSuggestions(userCrops);
      setSuggestions(result);
    } catch (err: any) {
      setAiError(err.message || 'Failed to get suggestions.');
    } finally {
      setIsAISuggesting(false);
    }
  };

  const AddTaskView = () => (
    <div className="p-4">
      <button onClick={() => setView('list')} className="flex items-center text-sm font-semibold text-gray-600 mb-4 hover:text-gray-900 transition-colors">
        <BackArrowIcon className="w-5 h-5 mr-1" /> Back to List
      </button>
      <form onSubmit={handleAddTask} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Task Title</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border rounded-lg bg-gray-50 focus:ring-2 focus:ring-green-500 focus:outline-none" required />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Crop</label>
            <select value={crop} onChange={e => setCrop(e.target.value)} className="w-full p-2 border rounded-lg bg-gray-50">
              <option>General</option>
              {userCrops.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Due Date</label>
            <input type="date" value={dueDate} min={new Date().toISOString().split('T')[0]} onChange={e => setDueDate(e.target.value)} className="w-full p-2 border rounded-lg bg-gray-50 cursor-pointer" />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">Priority</label>
          <div className="flex justify-around">
            {(['Low', 'Medium', 'High'] as const).map(p => (
              <button key={p} type="button" onClick={() => setPriority(p)} className={`flex-1 p-2 rounded-lg font-semibold border-2 transition-colors ${priority === p ? `${priorityColors[p].bg} ${priorityColors[p].border}` : 'border-transparent text-gray-600 bg-gray-50'}`}>
                {p}
              </button>
            ))}
          </div>
        </div>
        <button type="submit" className="w-full bg-green-600 hover:bg-green-700 transition-colors text-white p-3 rounded-lg font-bold">Add Task</button>
      </form>
      <div className="mt-6 border-t pt-4">
        <button onClick={handleGetAISuggestions} disabled={isAISuggesting} className="w-full bg-blue-600 hover:bg-blue-700 transition-colors text-white p-3 rounded-lg font-bold flex items-center justify-center h-12 disabled:bg-gray-400">
          {isAISuggesting ? <div className="spinner w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div> : <><BrainIcon className="w-5 h-5 mr-2" /> AI Suggest Tasks</>}
        </button>
        {aiError && <p className="text-red-500 text-sm text-center mt-2">{aiError}</p>}
        {suggestions.length > 0 && (
          <div className="mt-4 space-y-2">
            <h4 className="font-semibold text-gray-700">Suggestions for you:</h4>
            {suggestions.map((s, i) => (
              <div key={i} className="flex items-center justify-between bg-blue-50 p-2 rounded-lg border border-blue-100">
                <div>
                  <p className="text-sm font-medium">{s.title}</p>
                  <span className={`text-xs font-bold ${priorityColors[s.priority].text}`}>{s.priority} Priority</span>
                </div>
                <button onClick={() => handleAddSuggestion(s)} className="text-green-600 hover:text-green-800 transition-colors">
                  <PlusCircleIcon className="w-7 h-7" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );

  return (
    <div className="px-4 mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 flex items-center">
          <span className="bg-gradient-to-br from-green-500 to-emerald-600 p-1.5 rounded-xl mr-3 shadow-sm shadow-green-200">
            <ClipboardCheckIcon className="w-4 h-4 text-white" />
          </span>
          Task Reminder
        </h2>
        {tasks.length > 0 && (
          <span className="text-xs font-black text-gray-400 bg-gray-100 px-3 py-1 rounded-full">{completed.length}/{tasks.length} Done</span>
        )}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col max-h-[500px]">
        {view === 'list' ? (
          <>
            <div className="flex border-b sticky top-0 bg-white z-10 shrink-0">
              <button onClick={() => setTab('upcoming')} className={`flex-1 p-3 font-semibold transition-colors ${tab === 'upcoming' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500 hover:text-gray-700'}`}>Upcoming ({upcoming.length})</button>
              <button onClick={() => setTab('completed')} className={`flex-1 p-3 font-semibold transition-colors ${tab === 'completed' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500 hover:text-gray-700'}`}>Completed ({completed.length})</button>
            </div>
            <div className="p-4 space-y-3 overflow-y-auto">
              {(tab === 'upcoming' ? upcoming : completed).map(task => (
                <TaskItem key={task.id} task={task} onToggle={handleToggle} onDelete={handleDelete} />
              ))}
              {(tab === 'upcoming' ? upcoming : completed).length === 0 && (
                <div className="text-center text-gray-500 py-8">
                  <p className="font-semibold">No tasks yet!</p>
                  <p className="text-sm">Click "Add New Task" to get started.</p>
                </div>
              )}
            </div>
            <footer className="p-4 bg-gray-50 border-t sticky bottom-0 shrink-0">
              <button onClick={() => setView('add')} className="w-full bg-white border border-gray-200 hover:border-green-300 hover:bg-green-50 text-green-700 transition-colors p-3 rounded-xl font-bold flex items-center justify-center shadow-sm">
                <PlusCircleIcon className="w-5 h-5 mr-2" /> Add New Task
              </button>
            </footer>
          </>
        ) : (
          <div className="overflow-y-auto">
            <AddTaskView />
          </div>
        )}
      </div>
    </div>
  );
};
