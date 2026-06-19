import { useEffect, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Upload } from 'lucide-react'
import { Modal } from '@/components/ui/Modal'
import { Button } from '@/components/ui/Button'
import { FormField, Input, Select } from '@/components/ui/Input'
import { useFileStore } from '@/store/fileStore'
import type { FileRecord } from '@/types'

const schema = z.object({
  name: z.string().min(1, 'File name required'),
  file_type: z.enum(['pdf', 'image', 'document', 'spreadsheet', 'other']),
  category: z.enum(['lease', 'invoice', 'photo', 'inspection', 'insurance', 'contract', 'other']),
  size_kb: z.string().optional(),
  linked_type: z.string().optional(),
  linked_label: z.string().optional(),
  uploaded_by: z.string().optional(),
})

type FormValues = z.infer<typeof schema>

const FILE_TYPE_OPTIONS = [
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Image (JPG/PNG)' },
  { value: 'document', label: 'Document (Word)' },
  { value: 'spreadsheet', label: 'Spreadsheet (Excel)' },
  { value: 'other', label: 'Other' },
]

const CATEGORY_OPTIONS = [
  { value: 'lease', label: 'Lease Agreement' },
  { value: 'invoice', label: 'Invoice / Receipt' },
  { value: 'photo', label: 'Photo' },
  { value: 'inspection', label: 'Inspection Report' },
  { value: 'insurance', label: 'Insurance' },
  { value: 'contract', label: 'Contract / Agreement' },
  { value: 'other', label: 'Other' },
]

const LINKED_TYPE_OPTIONS = [
  { value: '', label: 'No linked entity' },
  { value: 'property', label: 'Property' },
  { value: 'tenant', label: 'Tenant' },
  { value: 'lease', label: 'Lease' },
  { value: 'vendor', label: 'Vendor' },
  { value: 'work_order', label: 'Work Order' },
]

interface Props {
  open: boolean
  onClose: () => void
}

export function UploadFileModal({ open, onClose }: Props) {
  const { addFile } = useFileStore()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      file_type: 'pdf',
      category: 'other',
      size_kb: '',
      linked_type: '',
      linked_label: '',
      uploaded_by: 'Morgan Chen',
    },
  })

  useEffect(() => {
    if (open) {
      reset({
        name: '',
        file_type: 'pdf',
        category: 'other',
        size_kb: '',
        linked_type: '',
        linked_label: '',
        uploaded_by: 'Morgan Chen',
      })
    }
  }, [open, reset])

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setValue('name', file.name)
      setValue('size_kb', String(Math.round(file.size / 1024)))
      const ext = file.name.split('.').pop()?.toLowerCase()
      if (ext === 'pdf') setValue('file_type', 'pdf')
      else if (['jpg', 'jpeg', 'png', 'gif', 'webp'].includes(ext ?? '')) setValue('file_type', 'image')
      else if (['doc', 'docx'].includes(ext ?? '')) setValue('file_type', 'document')
      else if (['xls', 'xlsx', 'csv'].includes(ext ?? '')) setValue('file_type', 'spreadsheet')
      else setValue('file_type', 'other')
    }
  }

  const onSubmit = (data: FormValues) => {
    addFile({
      company_id: 'company-demo',
      name: data.name,
      file_type: data.file_type as FileRecord['file_type'],
      category: data.category as FileRecord['category'],
      size_kb: data.size_kb ? parseFloat(data.size_kb) : 0,
      linked_type: (data.linked_type as FileRecord['linked_type']) || undefined,
      linked_label: data.linked_label || undefined,
      uploaded_by: data.uploaded_by || undefined,
    })
    onClose()
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Upload File"
      subtitle="Stage 1 — metadata only. File content is not stored."
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit(onSubmit)} loading={isSubmitting}>
            Save File Record
          </Button>
        </>
      }
    >
      {/* File picker (UI only) */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="mb-4 border-2 border-dashed border-slate-200 rounded-xl p-6 text-center cursor-pointer hover:border-navy-400 hover:bg-navy-50/30 transition-colors"
      >
        <Upload className="w-6 h-6 text-slate-300 mx-auto mb-2" />
        <p className="text-sm text-slate-500">Click to select a file</p>
        <p className="text-xs text-slate-400 mt-1">Auto-fills name and type — file is not actually uploaded</p>
        <input ref={fileInputRef} type="file" className="hidden" onChange={handleFileSelect} />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <FormField label="File Name" error={errors.name?.message} required className="col-span-2">
          <Input {...register('name')} placeholder="e.g. Lease_Agreement_Unit1A.pdf" error={!!errors.name} />
        </FormField>
        <FormField label="File Type" required>
          <Select {...register('file_type')} options={FILE_TYPE_OPTIONS} />
        </FormField>
        <FormField label="Category" required>
          <Select {...register('category')} options={CATEGORY_OPTIONS} />
        </FormField>
        <FormField label="Size (KB)">
          <Input {...register('size_kb')} type="number" min={0} placeholder="e.g. 250" />
        </FormField>
        <FormField label="Uploaded By">
          <Input {...register('uploaded_by')} placeholder="Your name" />
        </FormField>
        <FormField label="Linked To (Type)">
          <Select {...register('linked_type')} options={LINKED_TYPE_OPTIONS} />
        </FormField>
        <FormField label="Linked Entity Name">
          <Input {...register('linked_label')} placeholder="e.g. Jordan Blake" />
        </FormField>
      </div>
    </Modal>
  )
}
