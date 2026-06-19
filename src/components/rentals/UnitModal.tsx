import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { usePropertyStore } from '@/store/propertyStore'
import type { Unit, UnitStatus } from '@/types'

const schema = z.object({
  unit_number: z.string().min(1, 'Unit number is required'),
  floor: z.string().optional(),
  bedrooms: z.string(),
  bathrooms: z.string(),
  sqft: z.string().optional(),
  rent_amount: z.string().min(1, 'Rent amount is required'),
  deposit_amount: z.string(),
  status: z.enum(['vacant', 'occupied', 'notice', 'maintenance']),
  tenant_name: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  propertyId: string
  unit?: Unit
}

const STATUS_OPTIONS = [
  { value: 'vacant', label: 'Vacant' },
  { value: 'occupied', label: 'Occupied' },
  { value: 'notice', label: 'Notice' },
  { value: 'maintenance', label: 'Maintenance' },
]

const BED_OPTIONS = Array.from({ length: 6 }, (_, i) => ({
  value: String(i),
  label: i === 0 ? 'Studio' : `${i} Bedroom${i > 1 ? 's' : ''}`,
}))

const BATH_OPTIONS = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4].map((n) => ({
  value: String(n),
  label: `${n} Bathroom${n > 1 ? 's' : ''}`,
}))

export function UnitModal({ open, onClose, propertyId, unit }: Props) {
  const { addUnit, updateUnit } = usePropertyStore()
  const isEditing = !!unit

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      unit_number: '',
      floor: '',
      bedrooms: '1',
      bathrooms: '1',
      sqft: '',
      rent_amount: '',
      deposit_amount: '0',
      status: 'vacant',
      tenant_name: '',
      notes: '',
    },
  })

  const status = watch('status')

  useEffect(() => {
    if (open) {
      reset(
        unit
          ? {
              unit_number: unit.unit_number,
              floor: unit.floor != null ? String(unit.floor) : '',
              bedrooms: String(unit.bedrooms),
              bathrooms: String(unit.bathrooms),
              sqft: unit.sqft != null ? String(unit.sqft) : '',
              rent_amount: String(unit.rent_amount),
              deposit_amount: String(unit.deposit_amount),
              status: unit.status,
              tenant_name: unit.tenant_name ?? '',
              notes: unit.notes ?? '',
            }
          : {
              unit_number: '',
              floor: '',
              bedrooms: '1',
              bathrooms: '1',
              sqft: '',
              rent_amount: '',
              deposit_amount: '0',
              status: 'vacant',
              tenant_name: '',
              notes: '',
            }
      )
    }
  }, [open, unit, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      property_id: propertyId,
      unit_number: data.unit_number,
      floor: data.floor ? parseInt(data.floor) : undefined,
      bedrooms: parseInt(data.bedrooms) || 0,
      bathrooms: parseFloat(data.bathrooms) || 1,
      sqft: data.sqft ? parseInt(data.sqft) : undefined,
      rent_amount: parseFloat(data.rent_amount) || 0,
      deposit_amount: parseFloat(data.deposit_amount) || 0,
      status: data.status as UnitStatus,
      tenant_name: (data.status === 'occupied' || data.status === 'notice') && data.tenant_name
        ? data.tenant_name
        : undefined,
      notes: data.notes || undefined,
    }
    if (isEditing) {
      updateUnit(unit.id, payload)
    } else {
      addUnit(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Unit' : 'Add Unit'}
      subtitle={isEditing ? `Unit ${unit.unit_number}` : 'Enter unit details below'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Unit'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Unit Number" error={errors.unit_number?.message} required>
          <Input {...register('unit_number')} placeholder="e.g. 1A, 101, TH-3" error={!!errors.unit_number} />
        </FormField>

        <FormField label="Floor">
          <Input {...register('floor')} type="number" placeholder="e.g. 2" min={1} />
        </FormField>

        <FormField label="Bedrooms" required>
          <Select {...register('bedrooms')} options={BED_OPTIONS} />
        </FormField>

        <FormField label="Bathrooms" required>
          <Select {...register('bathrooms')} options={BATH_OPTIONS} />
        </FormField>

        <FormField label="Square Footage" hint="Optional">
          <Input {...register('sqft')} type="number" placeholder="e.g. 850" min={1} />
        </FormField>

        <FormField label="Status" required>
          <Select {...register('status')} options={STATUS_OPTIONS} />
        </FormField>

        <FormField label="Monthly Rent ($)" error={errors.rent_amount?.message} required>
          <Input {...register('rent_amount')} type="number" placeholder="e.g. 1850" min={0} step={50} error={!!errors.rent_amount} />
        </FormField>

        <FormField label="Security Deposit ($)" required>
          <Input {...register('deposit_amount')} type="number" placeholder="e.g. 1850" min={0} step={50} />
        </FormField>

        {(status === 'occupied' || status === 'notice') && (
          <FormField label="Tenant Name" className="col-span-2" hint="Current or departing tenant">
            <Input {...register('tenant_name')} placeholder="e.g. Jordan Blake" />
          </FormField>
        )}

        <FormField label="Notes" className="col-span-2">
          <Textarea {...register('notes')} placeholder="Internal notes about this unit..." />
        </FormField>
      </div>
    </Modal>
  )
}
