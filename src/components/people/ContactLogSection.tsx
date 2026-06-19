import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Phone, Mail, FileText, MessageSquare, MapPin, Plus, Trash2 } from 'lucide-react'
import { usePeopleStore } from '@/store/peopleStore'
import { useAuthStore } from '@/store/authStore'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import { formatDate } from '@/lib/utils'
import type { ContactLog } from '@/types'

const schema = z.object({
  type: z.enum(['note', 'call', 'email', 'sms', 'visit']),
  subject: z.string().min(1, 'Subject is required'),
  body: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const TYPE_OPTIONS = [
  { value: 'note', label: 'Note' },
  { value: 'call', label: 'Phone Call' },
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS / Text' },
  { value: 'visit', label: 'In-Person Visit' },
]

const TYPE_ICON: Record<ContactLog['type'], React.ReactNode> = {
  note: <FileText className="h-4 w-4" />,
  call: <Phone className="h-4 w-4" />,
  email: <Mail className="h-4 w-4" />,
  sms: <MessageSquare className="h-4 w-4" />,
  visit: <MapPin className="h-4 w-4" />,
}

const TYPE_COLORS: Record<ContactLog['type'], string> = {
  note: 'bg-slate-100 text-slate-600',
  call: 'bg-green-50 text-green-700',
  email: 'bg-blue-50 text-blue-700',
  sms: 'bg-violet-50 text-violet-700',
  visit: 'bg-amber-50 text-amber-700',
}

interface Props {
  linkedType: ContactLog['linked_type']
  linkedId: string
}

export function ContactLogSection({ linkedType, linkedId }: Props) {
  const { user } = useAuthStore()
  const { getContactLogsFor, addContactLog, deleteContactLog } = usePeopleStore()
  const [modalOpen, setModalOpen] = useState(false)

  const logs = getContactLogsFor(linkedType, linkedId)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'note', subject: '', body: '' },
  })

  const onSubmit = (data: FormValues) => {
    addContactLog({
      company_id: 'company-demo',
      type: data.type,
      subject: data.subject,
      body: data.body || undefined,
      linked_type: linkedType,
      linked_id: linkedId,
      created_by_name: user?.full_name,
    })
    reset()
    setModalOpen(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-base font-semibold text-slate-800">Contact History</h3>
        <Button size="sm" onClick={() => setModalOpen(true)}>
          <Plus className="h-4 w-4" />
          Log Activity
        </Button>
      </div>

      {logs.length === 0 ? (
        <div className="text-center py-10 text-slate-400 text-sm border border-dashed border-slate-200 rounded-lg">
          No contact history yet. Log a call, email, or note to get started.
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => (
            <div
              key={log.id}
              className="flex gap-3 p-4 bg-white border border-slate-200 rounded-lg group"
            >
              <div
                className={`mt-0.5 h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${TYPE_COLORS[log.type]}`}
              >
                {TYPE_ICON[log.type]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-medium text-slate-800 text-sm">{log.subject}</p>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs text-slate-400 whitespace-nowrap">
                      {formatDate(log.created_at)}
                    </span>
                    <button
                      onClick={() => deleteContactLog(log.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-slate-400 hover:text-red-500"
                      title="Delete log"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                {log.body && (
                  <p className="text-sm text-slate-600 mt-1 whitespace-pre-line">{log.body}</p>
                )}
                {log.created_by_name && (
                  <p className="text-xs text-slate-400 mt-1.5">— {log.created_by_name}</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={modalOpen}
        onClose={() => { setModalOpen(false); reset() }}
        title="Log Activity"
        subtitle="Record a call, email, visit, or note"
        footer={
          <>
            <Button variant="outline" onClick={() => { setModalOpen(false); reset() }}>
              Cancel
            </Button>
            <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
              Save Log
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <FormField label="Type" required>
            <Select {...register('type')} options={TYPE_OPTIONS} />
          </FormField>
          <FormField label="Subject" error={errors.subject?.message} required>
            <Input
              {...register('subject')}
              placeholder="e.g. Discussed lease renewal"
              error={!!errors.subject}
            />
          </FormField>
          <FormField label="Notes / Details">
            <Textarea
              {...register('body')}
              placeholder="Add details about this interaction..."
              rows={4}
            />
          </FormField>
        </div>
      </Modal>
    </div>
  )
}
