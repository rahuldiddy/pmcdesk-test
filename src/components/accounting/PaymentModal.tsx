import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useAccountingStore } from '@/store/accountingStore'
import { usePeopleStore } from '@/store/peopleStore'

const schema = z.object({
  tenant_id: z.string().min(1, 'Tenant required'),
  charge_id: z.string().min(1, 'Charge required'),
  amount: z.string().min(1, 'Amount required'),
  payment_date: z.string().min(1, 'Date required'),
  method: z.enum(['check', 'cash', 'ach', 'portal', 'other']),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const METHOD_OPTIONS = [
  { value: 'check', label: 'Check' },
  { value: 'cash', label: 'Cash' },
  { value: 'ach', label: 'ACH / Bank Transfer' },
  { value: 'portal', label: 'Online Portal' },
  { value: 'other', label: 'Other' },
]

interface Props {
  open: boolean
  onClose: () => void
  prefillTenantId?: string
  prefillChargeId?: string
}

export function PaymentModal({ open, onClose, prefillTenantId, prefillChargeId }: Props) {
  const { addPayment, charges, getPaymentsByCharge } = useAccountingStore()
  const { tenants } = usePeopleStore()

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
      tenant_id: prefillTenantId ?? '',
      charge_id: prefillChargeId ?? '',
      amount: '',
      payment_date: new Date().toISOString().split('T')[0],
      method: 'check',
      notes: '',
    },
  })

  const selectedTenantId = watch('tenant_id')
  const selectedChargeId = watch('charge_id')

  const tenantOptions = [
    { value: '', label: 'Select tenant…' },
    ...tenants
      .filter((t) => t.status === 'active')
      .map((t) => ({ value: t.id, label: `${t.first_name} ${t.last_name}` })),
  ]

  const tenantCharges = charges.filter(
    (c) =>
      c.tenant_id === selectedTenantId &&
      (c.payment_status === 'unpaid' || c.payment_status === 'partial' || c.payment_status === 'late')
  )

  const chargeOptions = [
    { value: '', label: 'Select charge…' },
    ...tenantCharges.map((c) => ({
      value: c.id,
      label: `${c.type.replace('_', ' ')} — $${c.amount.toLocaleString()} (due ${c.due_date})`,
    })),
  ]

  // Auto-fill remaining balance when charge selected
  useEffect(() => {
    if (selectedChargeId) {
      const charge = charges.find((c) => c.id === selectedChargeId)
      if (charge) {
        const paid = getPaymentsByCharge(selectedChargeId).reduce((s, p) => s + p.amount, 0)
        setValue('amount', String(charge.amount - paid))
      }
    }
  }, [selectedChargeId, charges, getPaymentsByCharge, setValue])

  useEffect(() => {
    if (open) {
      reset({
        tenant_id: prefillTenantId ?? '',
        charge_id: prefillChargeId ?? '',
        amount: '',
        payment_date: new Date().toISOString().split('T')[0],
        method: 'check',
        notes: '',
      })
    }
  }, [open, prefillTenantId, prefillChargeId, reset])

  const onSubmit = (data: FormValues) => {
    const charge = charges.find((c) => c.id === data.charge_id)
    addPayment({
      company_id: 'company-demo',
      charge_id: data.charge_id,
      lease_id: charge?.lease_id ?? '',
      tenant_id: data.tenant_id,
      amount: parseFloat(data.amount),
      payment_date: data.payment_date,
      method: data.method,
      notes: data.notes || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Log Payment"
      subtitle="Record a rent or charge payment"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            Log Payment
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Tenant" error={errors.tenant_id?.message} required className="col-span-2">
          <Select {...register('tenant_id')} options={tenantOptions} error={!!errors.tenant_id} />
        </FormField>
        <FormField label="Charge" error={errors.charge_id?.message} required className="col-span-2">
          <Select
            {...register('charge_id')}
            options={chargeOptions}
            error={!!errors.charge_id}
            disabled={!selectedTenantId}
          />
        </FormField>
        <FormField label="Amount ($)" error={errors.amount?.message} required>
          <Input {...register('amount')} type="number" min={0} step={0.01} error={!!errors.amount} />
        </FormField>
        <FormField label="Payment Date" error={errors.payment_date?.message} required>
          <Input {...register('payment_date')} type="date" error={!!errors.payment_date} />
        </FormField>
        <FormField label="Method" required>
          <Select {...register('method')} options={METHOD_OPTIONS} />
        </FormField>
        <FormField label="Notes">
          <Input {...register('notes')} placeholder="Check #, reference…" />
        </FormField>
      </div>
    </Modal>
  )
}
