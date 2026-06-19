import { useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select, Textarea } from '@/components/ui/Input'
import { usePropertyStore } from '@/store/propertyStore'
import type { Property } from '@/types'

const schema = z.object({
  name: z.string().min(2, 'Name is required'),
  address: z.string().min(5, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  zip: z.string().min(5, 'ZIP code is required'),
  type: z.enum(['residential', 'commercial', 'mixed']),
  owner_id: z.string().optional(),
  notes: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

interface Props {
  open: boolean
  onClose: () => void
  property?: Property
}

const TYPE_OPTIONS = [
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'mixed', label: 'Mixed Use' },
]

const US_STATES = [
  'AL','AK','AZ','AR','CA','CO','CT','DE','FL','GA','HI','ID','IL','IN','IA',
  'KS','KY','LA','ME','MD','MA','MI','MN','MS','MO','MT','NE','NV','NH','NJ',
  'NM','NY','NC','ND','OH','OK','OR','PA','RI','SC','SD','TN','TX','UT','VT',
  'VA','WA','WV','WI','WY',
].map((s) => ({ value: s, label: s }))

export function PropertyModal({ open, onClose, property }: Props) {
  const { addProperty, updateProperty, owners } = usePropertyStore()
  const isEditing = !!property

  const ownerOptions = [
    { value: '', label: 'No owner assigned' },
    ...owners.map((o) => ({
      value: o.id,
      label: `${o.first_name} ${o.last_name}`,
    })),
  ]

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      address: '',
      city: '',
      state: 'WA',
      zip: '',
      type: 'residential',
      owner_id: '',
      notes: '',
    },
  })

  useEffect(() => {
    if (open) {
      reset(
        property
          ? {
              name: property.name,
              address: property.address,
              city: property.city,
              state: property.state,
              zip: property.zip,
              type: property.type,
              owner_id: property.owner_id ?? '',
              notes: property.notes ?? '',
            }
          : {
              name: '',
              address: '',
              city: '',
              state: 'WA',
              zip: '',
              type: 'residential',
              owner_id: '',
              notes: '',
            }
      )
    }
  }, [open, property, reset])

  const onSubmit = (data: FormValues) => {
    const payload = {
      ...data,
      owner_id: data.owner_id || undefined,
      notes: data.notes || undefined,
      company_id: 'company-demo',
    }
    if (isEditing) {
      updateProperty(property.id, payload)
    } else {
      addProperty(payload)
    }
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={isEditing ? 'Edit Property' : 'Add Property'}
      subtitle={isEditing ? property.name : 'Enter the property details below'}
      size="lg"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            {isEditing ? 'Save Changes' : 'Add Property'}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <FormField label="Property Name" error={errors.name?.message} required className="col-span-2">
          <Input {...register('name')} placeholder="e.g. Maple Heights Apartments" error={!!errors.name} />
        </FormField>

        <FormField label="Street Address" error={errors.address?.message} required className="col-span-2">
          <Input {...register('address')} placeholder="e.g. 1240 Maple Ave" error={!!errors.address} />
        </FormField>

        <FormField label="City" error={errors.city?.message} required>
          <Input {...register('city')} placeholder="e.g. Seattle" error={!!errors.city} />
        </FormField>

        <div className="grid grid-cols-2 gap-3">
          <FormField label="State" error={errors.state?.message} required>
            <Select {...register('state')} options={US_STATES} error={!!errors.state} />
          </FormField>

          <FormField label="ZIP Code" error={errors.zip?.message} required>
            <Input {...register('zip')} placeholder="98101" maxLength={10} error={!!errors.zip} />
          </FormField>
        </div>

        <FormField label="Property Type" error={errors.type?.message} required>
          <Select
            {...register('type')}
            options={TYPE_OPTIONS}
            error={!!errors.type}
          />
        </FormField>

        <FormField label="Assign Owner">
          <Select
            {...register('owner_id')}
            options={ownerOptions}
          />
        </FormField>

        <FormField label="Notes" className="col-span-2">
          <Textarea {...register('notes')} placeholder="Internal notes about this property..." />
        </FormField>
      </div>
    </Modal>
  )
}
