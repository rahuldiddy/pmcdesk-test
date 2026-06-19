import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useTaskStore } from '@/store/taskStore'
import type { Task } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Title required'),
  category: z.enum(['general', 'maintenance', 'leasing', 'accounting', 'communication', 'inspection', 'other']),
  priority: z.enum(['low', 'medium', 'high']),
  status: z.enum(['open', 'in_progress', 'done']),
  assignee_name: z.string().optional(),
  due_date: z.string().optional(),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const CATEGORY_OPTIONS = [
  { value: 'general', label: 'General' },
  { value: 'maintenance', label: 'Maintenance' },
  { value: 'leasing', label: 'Leasing' },
  { value: 'accounting', label: 'Accounting' },
  { value: 'communication', label: 'Communication' },
  { value: 'inspection', label: 'Inspection' },
  { value: 'other', label: 'Other' },
]

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

const STATUS_OPTIONS = [
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
]

interface Props {
  open: boolean
  onClose: () => void
  task?: Task
  defaultStatus?: Task['status']
}

export function TaskModal({ open, onClose, task, defaultStatus = 'open' }: Props) {
  const { addTask, updateTask } = useTaskStore()
  const isEditing = !!task

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      category: 'general',
      priority: 'medium',
      status: defaultStatus,
      assignee_name: '',
      due_date: '',
      description: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        task
          ? {
              title: task.title,
              category: task.category,
              priority: task.priority,
              status: task.status,
              assignee_name: task.assignee_name ?? '',
              due_date: task.due_date ?? '',
              description: task.description ?? '',
            }
          : {
              title: '',
              category: 'general',
              priority: 'medium',
              status: defaultStatus,
              assignee_name: '',
              due_date: '',
              description: '',
            }
      )
    }
  }, [open, task, defaultStatus, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      title: data.title,
      category: data.category,
      priority: data.priority,
      status: data.status,
      assignee_name: data.assignee_name || undefined,
      due_date: data.due_date || undefined,
      description: data.description || undefined,
    }
    if (isEditing) {
      updateTask(task.id, payload)
    } else {
      addTask(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Task' : 'Add Task'}
      subtitle="Create or update a team task"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Task'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Title" error={errors.title?.message} required className="col-span-2">
          <Input {...register('title')} placeholder="What needs to be done?" error={!!errors.title} />
        </FormField>
        <FormField label="Category" required>
          <Select {...register('category')} options={CATEGORY_OPTIONS} />
        </FormField>
        <FormField label="Priority" required>
          <Select {...register('priority')} options={PRIORITY_OPTIONS} />
        </FormField>
        <FormField label="Status" required>
          <Select {...register('status')} options={STATUS_OPTIONS} />
        </FormField>
        <FormField label="Assignee">
          <Input {...register('assignee_name')} placeholder="Team member name" />
        </FormField>
        <FormField label="Due Date" className="col-span-2">
          <Input {...register('due_date')} type="date" />
        </FormField>
        <FormField label="Description" className="col-span-2">
          <Textarea {...register('description')} placeholder="Additional context or notes…" rows={3} />
        </FormField>
      </div>
    </Modal>
  )
}
