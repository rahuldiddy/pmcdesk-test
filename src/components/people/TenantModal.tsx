import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { usePeopleStore } from '@/store/peopleStore'
import type { Tenant } from '@/types'

const schema = z.object({
  first_name: z.string().min(1, 'First name is required'),
  last_name: z.string().min(1, 'Last name is required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  dob: z.string().optional(),
  status: z.enum(['active', 'past', 'applicant', 'eviction']),
  emergency_contact_name: z.string().optional(),
  emergency_contact_phone: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'applicant', label: 'Applicant' },
  { value: 'past', label: 'Past Tenant' },
  { value: 'eviction', label: 'Eviction' },
]

interface Props {
  open: boolean
  onClose: () => void
  tenant?: Tenant
}

export function TenantModal({ open, onClose, tenant }: Props) {
  const { addTenant, updateTenant } = usePeopleStore()
  const isEditing = !!tenant

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      first_name: '',
      last_name: '',
      email: '',
      phone: '',
      dob: '',
      status: 'active',
      emergency_contact_name: '',
      emergency_contact_phone: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        tenant
          ? {
              first_name: tenant.first_name,
              last_name: tenant.last_name,
              email: tenant.email,
              phone: tenant.phone ?? '',
              dob: tenant.dob ?? '',
              status: tenant.status,
              emergency_contact_name: tenant.emergency_contact_name ?? '',
              emergency_contact_phone: tenant.emergency_contact_phone ?? '',
              notes: tenant.notes ?? '',
            }
          : {
              first_name: '',
              last_name: '',
              email: '',
              phone: '',
              dob: '',
              status: 'active',
              emergency_contact_name: '',
              emergency_contact_phone: '',
              notes: '',
            }
      )
    }
  }, [open, tenant, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      first_name: data.first_name,
      last_name: data.last_name,
      email: data.email,
      phone: data.phone || undefined,
      dob: data.dob || undefined,
      status: data.status,
      emergency_contact_name: data.emergency_contact_name || undefined,
      emergency_contact_phone: data.emergency_contact_phone || undefined,
      notes: data.notes || undefined,
      tags: tenant?.tags,
      unit_id: tenant?.unit_id,
      property_id: tenant?.property_id,
    }
    if (isEditing) {
      updateTenant(tenant.id, payload)
    } else {
      addTenant(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Tenant' : 'Add Tenant'}
      subtitle={isEditing ? `${tenant.first_name} ${tenant.last_name}` : 'Enter tenant details'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Tenant'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="First Name" error={errors.first_name?.message} required>
          <Input {...register('first_name')} placeholder="Jordan" error={!!errors.first_name} />
        </FormField>

        <FormField label="Last Name" error={errors.last_name?.message} required>
          <Input {...register('last_name')} placeholder="Blake" error={!!errors.last_name} />
        </FormField>

        <FormField label="Email" error={errors.email?.message} required>
          <Input
            {...register('email')}
            type="email"
            placeholder="jordan@email.com"
            error={!!errors.email}
          />
        </FormField>

        <FormField label="Phone">
          <Input {...register('phone')} placeholder="(206) 555-1001" />
        </FormField>

        <FormField label="Date of Birth">
          <Input {...register('dob')} type="date" />
        </FormField>

        <FormField label="Status" required>
          <Select {...register('status')} options={STATUS_OPTIONS} />
        </FormField>

        <FormField label="Emergency Contact Name">
          <Input {...register('emergency_contact_name')} placeholder="Casey Blake" />
        </FormField>

        <FormField label="Emergency Contact Phone">
          <Input {...register('emergency_contact_phone')} placeholder="(206) 555-9001" />
        </FormField>

        <FormField label="Notes" className="col-span-2">
          <Textarea {...register('notes')} placeholder="Internal notes about this tenant..." />
        </FormField>
      </div>
    </Modal>
  )
}
