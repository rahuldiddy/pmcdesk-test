import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { usePeopleStore } from '@/store/peopleStore'
import type { Vendor } from '@/types'

const schema = z.object({
  company_name: z.string().min(1, 'Company name is required'),
  contact_name: z.string().min(1, 'Contact name is required'),
  trade_type: z.enum([
    'plumbing',
    'electrical',
    'hvac',
    'general',
    'landscaping',
    'cleaning',
    'painting',
    'roofing',
    'other',
  ]),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  address: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const TRADE_OPTIONS = [
  { value: 'plumbing', label: 'Plumbing' },
  { value: 'electrical', label: 'Electrical' },
  { value: 'hvac', label: 'HVAC' },
  { value: 'general', label: 'General Contractor' },
  { value: 'landscaping', label: 'Landscaping' },
  { value: 'cleaning', label: 'Cleaning' },
  { value: 'painting', label: 'Painting' },
  { value: 'roofing', label: 'Roofing' },
  { value: 'other', label: 'Other' },
]

interface Props {
  open: boolean
  onClose: () => void
  vendor?: Vendor
}

export function VendorModal({ open, onClose, vendor }: Props) {
  const { addVendor, updateVendor } = usePeopleStore()
  const isEditing = !!vendor

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      company_name: '',
      contact_name: '',
      trade_type: 'general',
      email: '',
      phone: '',
      address: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        vendor
          ? {
              company_name: vendor.company_name,
              contact_name: vendor.contact_name,
              trade_type: vendor.trade_type,
              email: vendor.email,
              phone: vendor.phone ?? '',
              address: vendor.address ?? '',
              notes: vendor.notes ?? '',
            }
          : {
              company_name: '',
              contact_name: '',
              trade_type: 'general',
              email: '',
              phone: '',
              address: '',
              notes: '',
            }
      )
    }
  }, [open, vendor, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      company_id: 'company-demo',
      company_name: data.company_name,
      contact_name: data.contact_name,
      trade_type: data.trade_type,
      email: data.email,
      phone: data.phone || undefined,
      address: data.address || undefined,
      notes: data.notes || undefined,
    }
    if (isEditing) {
      updateVendor(vendor.id, payload)
    } else {
      addVendor(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Vendor' : 'Add Vendor'}
      subtitle={isEditing ? vendor.company_name : 'Enter vendor details'}
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Vendor'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Company Name" error={errors.company_name?.message} required>
          <Input
            {...register('company_name')}
            placeholder="Pacific Plumbing Co."
            error={!!errors.company_name}
          />
        </FormField>

        <FormField label="Contact Name" error={errors.contact_name?.message} required>
          <Input
            {...register('contact_name')}
            placeholder="Mike Torres"
            error={!!errors.contact_name}
          />
        </FormField>

        <FormField label="Trade / Specialty" required>
          <Select {...register('trade_type')} options={TRADE_OPTIONS} />
        </FormField>

        <FormField label="Email" error={errors.email?.message} required>
          <Input
            {...register('email')}
            type="email"
            placeholder="mike@company.com"
            error={!!errors.email}
          />
        </FormField>

        <FormField label="Phone">
          <Input {...register('phone')} placeholder="(206) 555-7001" />
        </FormField>

        <FormField label="Address">
          <Input {...register('address')} placeholder="123 Main St, Seattle, WA" />
        </FormField>

        <FormField label="Notes" className="col-span-2">
          <Textarea {...register('notes')} placeholder="Notes about this vendor..." />
        </FormField>
      </div>
    </Modal>
  )
}
