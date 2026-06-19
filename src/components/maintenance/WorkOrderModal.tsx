import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { useMaintenanceStore } from '@/store/maintenanceStore'
import { usePropertyStore } from '@/store/propertyStore'
import { usePeopleStore } from '@/store/peopleStore'
import type { WorkOrder } from '@/types'

const schema = z.object({
  title: z.string().min(1, 'Title required'),
  category: z.enum([
    'plumbing', 'electrical', 'hvac', 'appliance',
    'structural', 'pest', 'landscaping', 'cleaning', 'general', 'other',
  ]),
  priority: z.enum(['low', 'medium', 'high', 'emergency']),
  status: z.enum(['new', 'assigned', 'in_progress', 'waiting', 'completed', 'cancelled']),
  property_id: z.string().min(1, 'Property required'),
  unit_id: z.string().optional(),
  description: z.string().optional(),
  vendor_id: z.string().optional(),
  reported_by: z.string().optional(),
  estimated_cost: z.string().optional(),
  target_date: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const CATEGORY_OPTIONS = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'appliance', label: 'Appliance' },
  { value: 'structural', label: 'Structural' },
  { value: 'pest', label: 'Pest Control' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'general', label: 'General' },
  { value: 'other', label: 'Other' },
]

const PRIORITY_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'emergency', label: 'Emergency' },
]

const STATUS_OPTIONS = [
  { value: 'new', label: 'New' },
  { value: 'assigned', label: 'Assigned' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'waiting', label: 'Waiting on Parts' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
]

interface Props {
  open: boolean
  onClose: () => void
  workOrder?: WorkOrder
}

export function WorkOrderModal({ open, onClose, workOrder }: Props) {
  const { addWorkOrder, updateWorkOrder } = useMaintenanceStore()
  const { properties, units } = usePropertyStore()
  const { vendors } = usePeopleStore()
  const isEditing = !!workOrder

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      category: 'general',
      priority: 'medium',
      status: 'new',
      property_id: '',
      unit_id: '',
      description: '',
      vendor_id: '',
      reported_by: '',
      estimated_cost: '',
      target_date: '',
      notes: '',
    },
  })

  const selectedPropertyId = watch('property_id')

  const propertyUnits = units.filter((u) => u.property_id === selectedPropertyId)

  useEffect(() => {
    if (open) {
      reset(
        workOrder
          ? {
              title: workOrder.title,
              category: workOrder.category,
              priority: workOrder.priority,
              status: workOrder.status,
              property_id: workOrder.property_id,
              unit_id: workOrder.unit_id ?? '',
              description: workOrder.description ?? '',
              vendor_id: workOrder.vendor_id ?? '',
              reported_by: workOrder.reported_by ?? '',
              estimated_cost: workOrder.estimated_cost != null ? String(workOrder.estimated_cost) : '',
              target_date: workOrder.target_date ?? '',
              notes: workOrder.notes ?? '',
            }
          : {
              title: '',
              category: 'general',
              priority: 'medium',
              status: 'new',
              property_id: '',
              unit_id: '',
              description: '',
              vendor_id: '',
              reported_by: '',
              estimated_cost: '',
              target_date: '',
              notes: '',
            }
      )
    }
  }, [open, workOrder, reset])

  const propertyOptions = [
    { value: '', label: 'Select property…' },
    ...properties.map((p) => ({ value: p.id, label: p.name })),
  ]

  const unitOptions = [
    { value: '', label: 'No specific unit (common area)' },
    ...propertyUnits.map((u) => ({
      value: u.id,
      label: `Unit ${u.unit_number}${u.tenant_name ? ` — ${u.tenant_name}` : ''}`,
    })),
  ]

  const vendorOptions = [
    { value: '', label: 'No vendor assigned' },
    ...vendors.map((v) => ({
      value: v.id,
      label: `${v.company_name} (${v.trade_type})`,
    })),
  ]

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      property_id: data.property_id,
      unit_id: data.unit_id || undefined,
      title: data.title,
      category: data.category,
      priority: data.priority,
      status: data.status,
      description: data.description || undefined,
      vendor_id: data.vendor_id || undefined,
      reported_by: data.reported_by || undefined,
      estimated_cost: data.estimated_cost ? parseFloat(data.estimated_cost) : undefined,
      target_date: data.target_date || undefined,
      notes: data.notes || undefined,
    }
    if (isEditing) {
      updateWorkOrder(workOrder.id, payload)
    } else {
      addWorkOrder(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Work Order' : 'New Work Order'}
      subtitle="Log a maintenance request or work order"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Create Work Order'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Title" error={errors.title?.message} required className="col-span-2">
          <Input {...register('title')} placeholder="e.g. Leaky kitchen faucet" error={!!errors.title} />
        </FormField>

        <FormField label="Category" required>
          <Select {...register('category')} options={CATEGORY_OPTIONS} />
        </FormField>
        <FormField label="Priority" required>
          <Select {...register('priority')} options={PRIORITY_OPTIONS} />
        </FormField>

        <FormField label="Property" error={errors.property_id?.message} required className="col-span-2">
          <Select {...register('property_id')} options={propertyOptions} error={!!errors.property_id} />
        </FormField>
        <FormField label="Unit" className="col-span-2">
          <Select
            {...register('unit_id')}
            options={unitOptions}
            disabled={!selectedPropertyId}
          />
        </FormField>

        <FormField label="Status" required>
          <Select {...register('status')} options={STATUS_OPTIONS} />
        </FormField>
        <FormField label="Assigned Vendor">
          <Select {...register('vendor_id')} options={vendorOptions} />
        </FormField>

        <FormField label="Reported By">
          <Input {...register('reported_by')} placeholder="Tenant name or Manager" />
        </FormField>
        <FormField label="Estimated Cost ($)">
          <Input {...register('estimated_cost')} type="number" min={0} step={0.01} />
        </FormField>

        <FormField label="Target Completion Date" className="col-span-2">
          <Input {...register('target_date')} type="date" />
        </FormField>

        <FormField label="Description" className="col-span-2">
          <Textarea {...register('description')} placeholder="Describe the issue in detail…" rows={3} />
        </FormField>
        <FormField label="Internal Notes" className="col-span-2">
          <Textarea {...register('notes')} placeholder="Notes for your team…" rows={2} />
        </FormField>
      </div>
    </Modal>
  )
}
