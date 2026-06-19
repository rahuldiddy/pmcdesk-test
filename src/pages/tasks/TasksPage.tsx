import { useEffect, useState } from 'react'
import { Plus, CheckSquare, Clock, CircleDot, AlertTriangle, Pencil, Trash2 } from 'lucide-react'
import { useTaskStore } from '@/store/taskStore'
import { TaskModal } from '@/components/tasks/TaskModal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { Task, TaskStatus, TaskPriority, TaskCategory } from '@/types'

const PRIORITY_BADGE: Record<TaskPriority, string> = {
  high: 'bg-red-100 text-red-700 border border-red-200',
  medium: 'bg-amber-100 text-amber-700 border border-amber-200',
  low: 'bg-slate-100 text-slate-500 border border-slate-200',
}

const CATEGORY_BADGE: Record<TaskCategory, string> = {
  general: 'bg-slate-100 text-slate-600',
  maintenance: 'bg-orange-100 text-orange-700',
  leasing: 'bg-blue-100 text-blue-700',
  accounting: 'bg-green-100 text-green-700',
  communication: 'bg-purple-100 text-purple-700',
  inspection: 'bg-indigo-100 text-indigo-700',
  other: 'bg-slate-100 text-slate-500',
}

const CATEGORY_LABEL: Record<TaskCategory, string> = {
  general: 'General',
  maintenance: 'Maintenance',
  leasing: 'Leasing',
  accounting: 'Accounting',
  communication: 'Communication',
  inspection: 'Inspection',
  other: 'Other',
}

const COLUMNS: { key: TaskStatus; label: string; icon: React.ElementType; color: string; border: string }[] = [
  { key: 'open', label: 'Open', icon: CircleDot, color: 'text-slate-500', border: 'border-slate-300' },
  { key: 'in_progress', label: 'In Progress', icon: Clock, color: 'text-blue-600', border: 'border-blue-400' },
  { key: 'done', label: 'Done', icon: CheckSquare, color: 'text-green-600', border: 'border-green-400' },
]

function isOverdue(task: Task): boolean {
  if (!task.due_date || task.status === 'done') return false
  return new Date(task.due_date) < new Date(new Date().toDateString())
}

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
  onMove: (id: string, status: TaskStatus) => void
  targetStatuses: { key: TaskStatus; label: string }[]
}

function TaskCard({ task, onEdit, onDelete, onMove, targetStatuses }: TaskCardProps) {
  const overdue = isOverdue(task)

  return (
    <div
      className={cn(
        'bg-white rounded-lg border p-3 group transition-shadow hover:shadow-md',
        overdue ? 'border-red-200 bg-red-50/30' : 'border-slate-200'
      )}
    >
      {/* Category + priority row */}
      <div className="flex items-center justify-between gap-2 mb-2">
        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', CATEGORY_BADGE[task.category])}>
          {CATEGORY_LABEL[task.category]}
        </span>
        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium capitalize', PRIORITY_BADGE[task.priority])}>
          {task.priority}
        </span>
      </div>

      {/* Title */}
      <p className={cn('text-sm font-medium leading-snug mb-2', overdue ? 'text-red-800' : 'text-slate-800')}>
        {task.title}
      </p>

      {/* Due date + assignee */}
      <div className="flex items-center justify-between text-xs text-slate-400 mb-3">
        <div className="flex items-center gap-2">
          {task.due_date && (
            <span className={cn('flex items-center gap-1', overdue && 'text-red-500 font-medium')}>
              {overdue && <AlertTriangle className="w-3 h-3" />}
              {task.due_date}
            </span>
          )}
        </div>
        {task.assignee_name && (
          <span className="truncate max-w-24">{task.assignee_name}</span>
        )}
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        {targetStatuses.map((s) => (
          <button
            key={s.key}
            onClick={() => onMove(task.id, s.key)}
            className="flex-1 text-xs text-center py-1 rounded border border-slate-200 text-slate-500 hover:bg-navy-50 hover:text-navy-700 hover:border-navy-200 transition-colors truncate px-1"
          >
            → {s.label}
          </button>
        ))}
        <button
          onClick={() => onEdit(task)}
          className="p-1.5 text-slate-300 hover:text-slate-600 transition-colors rounded"
        >
          <Pencil className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => onDelete(task.id)}
          className="p-1.5 text-slate-300 hover:text-red-500 transition-colors rounded"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  )
}

export default function TasksPage() {
  const { tasks, ensureSeeded, moveTask, deleteTask } = useTaskStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | undefined>()
  const [defaultColStatus, setDefaultColStatus] = useState<TaskStatus>('open')

  useEffect(() => {
    ensureSeeded()
  }, [ensureSeeded])

  const openCount = tasks.filter((t) => t.status === 'open').length
  const inProgressCount = tasks.filter((t) => t.status === 'in_progress').length
  const doneCount = tasks.filter((t) => t.status === 'done').length
  const overdueCount = tasks.filter(isOverdue).length

  const handleAddInColumn = (status: TaskStatus) => {
    setDefaultColStatus(status)
    setEditingTask(undefined)
    setModalOpen(true)
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task)
    setModalOpen(true)
  }

  const handleClose = () => {
    setModalOpen(false)
    setEditingTask(undefined)
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tasks</h1>
          <p className="text-sm text-slate-500 mt-0.5">Team task board</p>
        </div>
        <Button onClick={() => handleAddInColumn('open')}>
          <Plus className="w-4 h-4 mr-1.5" />
          Add Task
        </Button>
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <CircleDot className="w-4 h-4 text-slate-500" />
            <span className="text-xs text-slate-500 font-medium">Open</span>
          </div>
          <p className="text-2xl font-bold text-slate-700">{openCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <Clock className="w-4 h-4 text-blue-500" />
            <span className="text-xs text-slate-500 font-medium">In Progress</span>
          </div>
          <p className="text-2xl font-bold text-blue-600">{inProgressCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <CheckSquare className="w-4 h-4 text-green-500" />
            <span className="text-xs text-slate-500 font-medium">Done</span>
          </div>
          <p className="text-2xl font-bold text-green-600">{doneCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <div className="flex items-center gap-2 mb-1">
            <AlertTriangle className="w-4 h-4 text-red-500" />
            <span className="text-xs text-slate-500 font-medium">Overdue</span>
          </div>
          <p className="text-2xl font-bold text-red-600">{overdueCount}</p>
        </div>
      </div>

      {/* Kanban board */}
      <div className="grid grid-cols-3 gap-4">
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.key)
          const otherCols = COLUMNS.filter((c) => c.key !== col.key)

          return (
            <div key={col.key} className="flex flex-col min-h-96">
              {/* Column header */}
              <div
                className={cn(
                  'flex items-center justify-between px-3 py-2.5 rounded-t-xl border-t-2 bg-white border-x border-b border-slate-200 mb-0',
                  col.border
                )}
              >
                <div className="flex items-center gap-2">
                  <col.icon className={cn('w-4 h-4', col.color)} />
                  <span className="text-sm font-semibold text-slate-700">{col.label}</span>
                  <span className="text-xs bg-slate-100 text-slate-500 rounded-full px-2 py-0.5 font-medium">
                    {colTasks.length}
                  </span>
                </div>
                <button
                  onClick={() => handleAddInColumn(col.key)}
                  className="text-slate-400 hover:text-slate-600 transition-colors p-0.5"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              {/* Cards */}
              <div className="flex-1 bg-slate-50 rounded-b-xl border border-t-0 border-slate-200 p-2 space-y-2">
                {colTasks.length === 0 && (
                  <div className="py-8 text-center text-slate-300 text-xs">No tasks</div>
                )}
                {colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onEdit={handleEdit}
                    onDelete={deleteTask}
                    onMove={moveTask}
                    targetStatuses={otherCols.map((c) => ({ key: c.key, label: c.label }))}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>

      <TaskModal
        open={modalOpen}
        onClose={handleClose}
        task={editingTask}
        defaultStatus={defaultColStatus}
      />
    </div>
  )
}
