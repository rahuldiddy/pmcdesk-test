import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useAccountingStore } from '@/store/accountingStore'
import { usePeopleStore } from '@/store/peopleStore'
import { useLeasingStore } from '@/store/leasingStore'
import type { Charge } from '@/types'

const schema = z.object({
  tenant_id: z.string().min(1, 'Tenant required'),
  type: z.enum(['rent', 'deposit', 'late_fee', 'utility', 'misc']),
  amount: z.string().min(1, 'Amount required'),
  due_date: z.string().min(1, 'Due date required'),
  description: z.string().optional(),
  payment_status: z.enum(['paid', 'partial', 'late', 'unpaid']),
})

type FormValues = z.infer<typeof schema>

const TYPE_OPTIONS = [
  { value: 'rent', label: 'Rent' },
  { value: 'deposit', label: 'Security Deposit' },
  { value: 'late_fee', label: 'Late Fee' },
  { value: 'utility', label: 'Utility' },
  { value: 'misc', label: 'Miscellaneous' },
]

const STATUS_OPTIONS = [
  { value: 'unpaid', label: 'Unpaid' },
  { value: 'partial', label: 'Partial' },
  { value: 'paid', label: 'Paid' },
  { value: 'late', label: 'Late' },
]

interface Props {
  open: boolean
  onClose: () => void
  charge?: Charge
}

export function ChargeModal({ open, onClose, charge }: Props) {
  const { addCharge, updateCharge } = useAccountingStore()
  const { tenants } = usePeopleStore()
  const { leases } = useLeasingStore()
  const isEditing = !!charge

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
      type: 'rent',
      amount: '',
      due_date: '',
      description: '',
      payment_status: 'unpaid',
    },
  })

  const selectedTenantId = watch('tenant_id')
  const selectedType = watch('type')

  // Auto-fill amount from lease when type is rent
  useEffect(() => {
    if (!isEditing && selectedTenantId && selectedType === 'rent') {
      const lease = leases.find((l) => l.tenant_id === selectedTenantId && l.status === 'active')
      if (lease) setValue('amount', String(lease.monthly_rent))
    }
  }, [selectedTenantId, selectedType, leases, setValue, isEditing])

  useEffect(() => {
    if (open) {
      reset(
        charge
          ? {
              tenant_id: charge.tenant_id,
              type: charge.type,
              amount: String(charge.amount),
              due_date: charge.due_date,
              description: charge.description ?? '',
              payment_status: charge.payment_status,
            }
          : { tenant_id: '', type: 'rent', amount: '', due_date: '', description: '', payment_status: 'unpaid' }
      )
    }
  }, [open, charge, reset])

  const tenantOptions = [
    { value: '', label: 'Select tenant…' },
    ...tenants
      .filter((t) => t.status === 'active')
      .map((t) => ({ value: t.id, label: `${t.first_name} ${t.last_name}` })),
  ]

  const onSubmit = (data: FormValues) => {
    const lease = leases.find((l) => l.tenant_id === data.tenant_id && l.status === 'active')
    const payload = {
      company_id: 'company-demo',
      tenant_id: data.tenant_id,
      lease_id: lease?.id ?? charge?.lease_id ?? '',
      unit_id: lease?.unit_id ?? charge?.unit_id ?? '',
      type: data.type,
      amount: parseFloat(data.amount),
      due_date: data.due_date,
      description: data.description || undefined,
      payment_status: data.payment_status,
    }
    if (isEditing) {
      updateCharge(charge.id, payload)
    } else {
      addCharge(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Charge' : 'Add Charge'}
      subtitle="Create a charge against a tenant's lease"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Charge'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Tenant" error={errors.tenant_id?.message} required className="col-span-2">
          <Select {...register('tenant_id')} options={tenantOptions} error={!!errors.tenant_id} />
        </FormField>
        <FormField label="Charge Type" required>
          <Select {...register('type')} options={TYPE_OPTIONS} />
        </FormField>
        <FormField label="Payment Status" required>
          <Select {...register('payment_status')} options={STATUS_OPTIONS} />
        </FormField>
        <FormField label="Amount ($)" error={errors.amount?.message} required>
          <Input {...register('amount')} type="number" min={0} step={0.01} error={!!errors.amount} />
        </FormField>
        <FormField label="Due Date" error={errors.due_date?.message} required>
          <Input {...register('due_date')} type="date" error={!!errors.due_date} />
        </FormField>
        <FormField label="Description" className="col-span-2">
          <Input {...register('description')} placeholder="e.g. June 2026 rent" />
        </FormField>
      </div>
    </Modal>
  )
}
