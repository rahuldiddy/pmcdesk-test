import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useLeasingStore } from '@/store/leasingStore'
import { usePropertyStore } from '@/store/propertyStore'
import type { Applicant } from '@/types'

const schema = z.object({
  first_name: z.string().min(1, 'First name required'),
  last_name: z.string().min(1, 'Last name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  status: z.enum(['inquiry', 'showing', 'applied', 'approved', 'rejected', 'converted']),
  property_id: z.string().optional(),
  unit_id: z.string().optional(),
  showing_date: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const STATUS_OPTIONS = [
  { value: 'inquiry', label: 'Inquiry' },
  { value: 'showing', label: 'Showing Scheduled' },
  { value: 'applied', label: 'Application Submitted' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'converted', label: 'Converted to Lease' },
]

interface Props {
  open: boolean
  onClose: () => void
  applicant?: Applicant
}

export function ApplicantModal({ open, onClose, applicant }: Props) {
  const { addApplicant, updateApplicant } = useLeasingStore()
  const { properties, units } = usePropertyStore()
  const isEditing = !!applicant

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      status: 'inquiry',
      property_id: '',
      unit_id: '',
      showing_date: '',
      notes: '',
    },
  })

  const selectedPropertyId = watch('property_id')
  const filteredUnits = selectedPropertyId
    ? units.filter((u) => u.property_id === selectedPropertyId && u.status === 'vacant')
    : []

  const propertyOptions = [
    { value: '', label: 'Select property…' },
    ...properties.map((p) => ({ value: p.id, label: p.name })),
  ]
  const unitOptions = [
    { value: '', label: 'Select unit…' },
    ...filteredUnits.map((u) => ({
      value: u.id,
      label: `Unit ${u.unit_number} — ${u.bedrooms === 0 ? 'Studio' : `${u.bedrooms}bd`} · $${u.rent_amount}/mo`,
    })),
  ]

  useEffect(() => {
    if (open) {
      reset(
        applicant
          ? {
              first_name: applicant.first_name,
              last_name: applicant.last_name,
              email: applicant.email,
              phone: applicant.phone ?? '',
              status: applicant.status,
              property_id: applicant.property_id ?? '',
              unit_id: applicant.unit_id ?? '',
              showing_date: applicant.showing_date
                ? applicant.showing_date.slice(0, 16)
                : '',
              notes: applicant.notes ?? '',
            }
          : {
              first_name: '',
              last_name: '',
              email: '',
              phone: '',
              status: 'inquiry',
              property_id: '',
              unit_id: '',
              showing_date: '',
              notes: '',
            }
      )
    }
  }, [open, applicant, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      phone: data.phone || undefined,
      status: data.status,
      property_id: data.property_id || undefined,
      unit_id: data.unit_id || undefined,
      showing_date: data.showing_date ? new Date(data.showing_date).toISOString() : undefined,
      notes: data.notes || undefined,
    }
    if (isEditing) {
      updateApplicant(applicant.id, payload)
    } else {
      addApplicant(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Applicant' : 'Add Applicant'}
      subtitle="Prospect or applicant for a vacant unit"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Applicant'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="First Name" error={errors.first_name?.message} required>
          <Input {...register('first_name')} placeholder="Ryan" error={!!errors.first_name} />
        </FormField>

        <FormField label="Last Name" error={errors.last_name?.message} required>
          <Input {...register('last_name')} placeholder="Foster" error={!!errors.last_name} />
        </FormField>

        <FormField label="Email" error={errors.email?.message} required>
          <Input
            {...register('email')}
            type="email"
            placeholder="ryan@email.com"
            error={!!errors.email}
          />
        </FormField>

        <FormField label="Phone">
          <Input {...register('phone')} placeholder="(206) 555-8003" />
        </FormField>

        <FormField label="Stage" required>
          <Select {...register('status')} options={STATUS_OPTIONS} />
        </FormField>

        <FormField label="Target Property">
          <Select {...register('property_id')} options={propertyOptions} />
        </FormField>

        <FormField label="Target Unit" hint="Vacant units only">
          <Select
            {...register('unit_id')}
            options={unitOptions}
            disabled={!selectedPropertyId}
          />
        </FormField>

        <FormField label="Showing Date / Time">
          <Input {...register('showing_date')} type="datetime-local" />
        </FormField>

        <FormField label="Notes" className="col-span-2">
          <Textarea {...register('notes')} placeholder="Income, references, special requests…" />
        </FormField>
      </div>
    </Modal>
  )
}
