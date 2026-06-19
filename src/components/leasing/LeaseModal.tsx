import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useLeasingStore } from '@/store/leasingStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import type { Lease } from '@/types'

const schema = z.object({
  tenant_id: z.string().min(1, 'Tenant is required'),
  property_id: z.string().min(1, 'Property is required'),
  unit_id: z.string().min(1, 'Unit is required'),
  start_date: z.string().min(1, 'Start date required'),
  end_date: z.string().min(1, 'End date required'),
  monthly_rent: z.string().min(1, 'Monthly rent required'),
  deposit_amount: z.string().min(1, 'Deposit required'),
  status: z.enum(['active', 'expired', 'terminated', 'upcoming']),
  terms_notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const STATUS_OPTIONS = [
  { value: 'active', label: 'Active' },
  { value: 'upcoming', label: 'Upcoming' },
  { value: 'expired', label: 'Expired' },
  { value: 'terminated', label: 'Terminated' },
]

interface Props {
  open: boolean
  onClose: () => void
  lease?: Lease
}

export function LeaseModal({ open, onClose, lease }: Props) {
  const { addLease, updateLease } = useLeasingStore()
  const { properties, units } = usePropertyStore()
  const { tenants } = usePeopleStore()
  const isEditing = !!lease

  const {
    register,
    handleSubmit,
    watch,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      tenant_id: '',
      property_id: '',
      unit_id: '',
      start_date: '',
      end_date: '',
      monthly_rent: '',
      deposit_amount: '',
      status: 'active',
      terms_notes: '',
    },
  })

  const selectedPropertyId = watch('property_id')
  const selectedUnitId = watch('unit_id')

  const propertyOptions = [
    { value: '', label: 'Select property…' },
    ...properties.map((p) => ({ value: p.id, label: p.name })),
  ]

  const unitOptions = [
    { value: '', label: 'Select unit…' },
    ...(selectedPropertyId
      ? units
          .filter((u) => u.property_id === selectedPropertyId)
          .map((u) => ({
            value: u.id,
            label: `Unit ${u.unit_number} — ${u.bedrooms === 0 ? 'Studio' : `${u.bedrooms}bd/${u.bathrooms}ba`}`,
          }))
      : []),
  ]

  const tenantOptions = [
    { value: '', label: 'Select tenant…' },
    ...tenants
      .filter((t) => t.status === 'active' || t.status === 'applicant')
      .map((t) => ({ value: t.id, label: `${t.first_name} ${t.last_name}` })),
  ]

  // Auto-fill rent/deposit when unit is selected
  useEffect(() => {
    if (!isEditing && selectedUnitId) {
      const unit = units.find((u) => u.id === selectedUnitId)
      if (unit) {
        setValue('monthly_rent', String(unit.rent_amount))
        setValue('deposit_amount', String(unit.deposit_amount))
      }
    }
  }, [selectedUnitId, units, setValue, isEditing])

  useEffect(() => {
    if (open) {
      reset(
        lease
          ? {
              tenant_id: lease.tenant_id,
              property_id: lease.property_id,
              unit_id: lease.unit_id,
              start_date: lease.start_date,
              end_date: lease.end_date,
              monthly_rent: String(lease.monthly_rent),
              deposit_amount: String(lease.deposit_amount),
              status: lease.status,
              terms_notes: lease.terms_notes ?? '',
            }
          : {
              tenant_id: '',
              property_id: '',
              unit_id: '',
              start_date: '',
              end_date: '',
              monthly_rent: '',
              deposit_amount: '',
              status: 'active',
              terms_notes: '',
            }
      )
    }
  }, [open, lease, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      tenant_id: data.tenant_id,
      property_id: data.property_id,
      unit_id: data.unit_id,
      start_date: data.start_date,
      end_date: data.end_date,
      monthly_rent: parseFloat(data.monthly_rent),
      deposit_amount: parseFloat(data.deposit_amount),
      status: data.status,
      terms_notes: data.terms_notes || undefined,
    }
    if (isEditing) {
      updateLease(lease.id, payload)
    } else {
      addLease(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Lease' : 'Create Lease'}
      subtitle={isEditing ? 'Update lease details' : 'Set up a new lease agreement'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Lease'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Tenant" error={errors.tenant_id?.message} required className="col-span-2">
          <Select {...register('tenant_id')} options={tenantOptions} error={!!errors.tenant_id} />
        </FormField>

        <FormField label="Property" error={errors.property_id?.message} required>
          <Select
            {...register('property_id')}
            options={propertyOptions}
            error={!!errors.property_id}
          />
        </FormField>

        <FormField label="Unit" error={errors.unit_id?.message} required>
          <Select
            {...register('unit_id')}
            options={unitOptions}
            error={!!errors.unit_id}
            disabled={!selectedPropertyId}
          />
        </FormField>

        <FormField label="Start Date" error={errors.start_date?.message} required>
          <Input {...register('start_date')} type="date" error={!!errors.start_date} />
        </FormField>

        <FormField label="End Date" error={errors.end_date?.message} required>
          <Input {...register('end_date')} type="date" error={!!errors.end_date} />
        </FormField>

        <FormField label="Monthly Rent ($)" error={errors.monthly_rent?.message} required>
          <Input
            {...register('monthly_rent')}
            type="number"
            min={0}
            step={50}
            error={!!errors.monthly_rent}
          />
        </FormField>

        <FormField label="Security Deposit ($)" error={errors.deposit_amount?.message} required>
          <Input
            {...register('deposit_amount')}
            type="number"
            min={0}
            step={50}
            error={!!errors.deposit_amount}
          />
        </FormField>

        <FormField label="Status" required>
          <Select {...register('status')} options={STATUS_OPTIONS} />
        </FormField>

        <FormField label="Terms / Notes" className="col-span-2">
          <Textarea
            {...register('terms_notes')}
            placeholder="Pet policy, parking assignment, special terms…"
          />
        </FormField>
      </div>
    </Modal>
  )
}
