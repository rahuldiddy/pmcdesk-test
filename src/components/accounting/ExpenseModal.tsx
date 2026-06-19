import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useAccountingStore } from '@/store/accountingStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import type { Expense } from '@/types'

const schema = z.object({
  property_id: z.string().min(1, 'Property required'),
  category: z.enum([
    'maintenance', 'utilities', 'insurance', 'taxes',
    'landscaping', 'cleaning', 'management_fee', 'supplies', 'other',
  ]),
  amount: z.string().min(1, 'Amount required'),
  date: z.string().min(1, 'Date required'),
  vendor_id: z.string().optional(),
  description: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const CATEGORY_OPTIONS = [
  { value: 'maintenance', label: 'Maintenance & Repairs' },
  { value: 'utilities', label: 'Utilities' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'taxes', label: 'Property Taxes' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'management_fee', label: 'Management Fee' },
  { value: 'supplies', label: 'Supplies' },
  { value: 'other', label: 'Other' },
]

interface Props {
  open: boolean
  onClose: () => void
  expense?: Expense
}

export function ExpenseModal({ open, onClose, expense }: Props) {
  const { addExpense, updateExpense } = useAccountingStore()
  const { properties } = usePropertyStore()
  const { vendors } = usePeopleStore()
  const isEditing = !!expense

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      property_id: '',
      category: 'maintenance',
      amount: '',
      date: new Date().toISOString().split('T')[0],
      vendor_id: '',
      description: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        expense
          ? {
              property_id: expense.property_id,
              category: expense.category,
              amount: String(expense.amount),
              date: expense.date,
              vendor_id: expense.vendor_id ?? '',
              description: expense.description ?? '',
            }
          : {
              property_id: '',
              category: 'maintenance',
              amount: '',
              date: new Date().toISOString().split('T')[0],
              vendor_id: '',
              description: '',
            }
      )
    }
  }, [open, expense, reset])

  const propertyOptions = [
    { value: '', label: 'Select property…' },
    ...properties.map((p) => ({ value: p.id, label: p.name })),
  ]

  const vendorOptions = [
    { value: '', label: 'No vendor' },
    ...vendors.map((v) => ({ value: v.id, label: `${v.company_name} (${v.contact_name})` })),
  ]

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      property_id: data.property_id,
      category: data.category,
      amount: parseFloat(data.amount),
      date: data.date,
      vendor_id: data.vendor_id || undefined,
      description: data.description || undefined,
    }
    if (isEditing) {
      updateExpense(expense.id, payload)
    } else {
      addExpense(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Expense' : 'Add Expense'}
      subtitle="Record a property operating expense"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Expense'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Property" error={errors.property_id?.message} required className="col-span-2">
          <Select {...register('property_id')} options={propertyOptions} error={!!errors.property_id} />
        </FormField>
        <FormField label="Category" required>
          <Select {...register('category')} options={CATEGORY_OPTIONS} />
        </FormField>
        <FormField label="Amount ($)" error={errors.amount?.message} required>
          <Input {...register('amount')} type="number" min={0} step={0.01} error={!!errors.amount} />
        </FormField>
        <FormField label="Date" error={errors.date?.message} required>
          <Input {...register('date')} type="date" error={!!errors.date} />
        </FormField>
        <FormField label="Vendor">
          <Select {...register('vendor_id')} options={vendorOptions} />
        </FormField>
        <FormField label="Description" className="col-span-2">
          <Textarea {...register('description')} placeholder="Describe the expense…" />
        </FormField>
      </div>
    </Modal>
  )
}
