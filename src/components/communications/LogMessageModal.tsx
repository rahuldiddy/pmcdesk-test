import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useCommunicationsStore } from '@/store/communicationsStore'
import type { CommChannel, CommDirection } from '@/types'

const schema = z.object({
  channel: z.enum(['email', 'sms', 'phone', 'portal', 'letter', 'in_person']),
  direction: z.enum(['inbound', 'outbound']),
  subject: z.string().min(1, 'Subject required'),
  recipient_name: z.string().optional(),
  recipient_type: z.string().optional(),
  sent_by: z.string().optional(),
  body: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const CHANNEL_OPTIONS = [
  { value: 'email', label: 'Email' },
  { value: 'sms', label: 'SMS / Text' },
  { value: 'phone', label: 'Phone Call' },
  { value: 'portal', label: 'Tenant Portal' },
  { value: 'letter', label: 'Letter / Mail' },
  { value: 'in_person', label: 'In Person' },
]

const DIRECTION_OPTIONS = [
  { value: 'outbound', label: 'Outbound (sent by us)' },
  { value: 'inbound', label: 'Inbound (received)' },
]

const RECIPIENT_TYPE_OPTIONS = [
  { value: '', label: 'No specific type' },
  { value: 'tenant', label: 'Tenant' },
  { value: 'owner', label: 'Owner' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'applicant', label: 'Applicant' },
]

interface Props {
  open: boolean
  onClose: () => void
}

export function LogMessageModal({ open, onClose }: Props) {
  const { addMessage } = useCommunicationsStore()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      channel: 'email',
      direction: 'outbound',
      subject: '',
      recipient_name: '',
      recipient_type: '',
      sent_by: 'Morgan Chen',
      body: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        channel: 'email',
        direction: 'outbound',
        subject: '',
        recipient_name: '',
        recipient_type: '',
        sent_by: 'Morgan Chen',
        body: '',
      })
    }
  }, [open, reset])

  const onSubmit = (data: FormValues) => {
    const recipientType = data.recipient_type as 'tenant' | 'owner' | 'vendor' | 'applicant' | undefined
    addMessage({
      company_id: 'company-demo',
      channel: data.channel as CommChannel,
      direction: data.direction as CommDirection,
      subject: data.subject,
      recipient_name: data.recipient_name || undefined,
      recipient_type: recipientType || undefined,
      sent_by: data.sent_by || undefined,
      body: data.body || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Communication"
      subtitle="Record an outbound message or inbound contact"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            Log Message
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Channel" required>
          <Select {...register('channel')} options={CHANNEL_OPTIONS} />
        </FormField>
        <FormField label="Direction" required>
          <Select {...register('direction')} options={DIRECTION_OPTIONS} />
        </FormField>
        <FormField label="Subject / Summary" error={errors.subject?.message} required className="col-span-2">
          <Input {...register('subject')} placeholder="e.g. Lease renewal offer — Unit 1B" error={!!errors.subject} />
        </FormField>
        <FormField label="Recipient Name">
          <Input {...register('recipient_name')} placeholder="Tenant, owner, or vendor name" />
        </FormField>
        <FormField label="Recipient Type">
          <Select {...register('recipient_type')} options={RECIPIENT_TYPE_OPTIONS} />
        </FormField>
        <FormField label="Sent By" className="col-span-2">
          <Input {...register('sent_by')} placeholder="Your name" />
        </FormField>
        <FormField label="Message Body / Notes" className="col-span-2">
          <Textarea {...register('body')} placeholder="Full message or call notes…" rows={4} />
        </FormField>
      </div>
    </Modal>
  )
}
