import { useEffect, useState } from 'react'
import {
  Upload, FileText, Image, FileSpreadsheet, File, Trash2,
  FolderOpen, Tag,
} from 'lucide-react'
import { useFileStore } from '@/store/fileStore'
import { UploadFileModal } from '@/components/files/UploadFileModal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { FileCategory, FileRecord } from '@/types'

const FILE_ICON: Record<FileRecord['file_type'], React.ElementType> = {
  pdf: FileText,
  image: Image,
  document: FileText,
  spreadsheet: FileSpreadsheet,
  other: File,
}

const FILE_ICON_COLOR: Record<FileRecord['file_type'], string> = {
  pdf: 'text-red-500 bg-red-50',
  image: 'text-blue-500 bg-blue-50',
  document: 'text-indigo-500 bg-indigo-50',
  spreadsheet: 'text-green-500 bg-green-50',
  other: 'text-slate-500 bg-slate-50',
}

const CATEGORY_BADGE: Record<FileCategory, string> = {
  lease: 'bg-blue-100 text-blue-700',
  invoice: 'bg-green-100 text-green-700',
  photo: 'bg-purple-100 text-purple-700',
  inspection: 'bg-amber-100 text-amber-700',
  insurance: 'bg-orange-100 text-orange-700',
  contract: 'bg-indigo-100 text-indigo-700',
  other: 'bg-slate-100 text-slate-500',
}

const CATEGORY_LABEL: Record<FileCategory, string> = {
  lease: 'Lease',
  invoice: 'Invoice',
  photo: 'Photo',
  inspection: 'Inspection',
  insurance: 'Insurance',
  contract: 'Contract',
  other: 'Other',
}

const LINKED_TYPE_LABEL: Record<string, string> = {
  property: 'Property',
  tenant: 'Tenant',
  lease: 'Lease',
  vendor: 'Vendor',
  work_order: 'Work Order',
}

const CATEGORY_TABS: { key: 'all' | FileCategory; label: string }[] = [
  { key: 'all', label: 'All Files' },
  { key: 'lease', label: 'Leases' },
  { key: 'invoice', label: 'Invoices' },
  { key: 'inspection', label: 'Inspections' },
  { key: 'insurance', label: 'Insurance' },
  { key: 'contract', label: 'Contracts' },
  { key: 'photo', label: 'Photos' },
  { key: 'other', label: 'Other' },
]

function formatSize(kb: number): string {
  if (kb >= 1024) return `${(kb / 1024).toFixed(1)} MB`
  return `${kb} KB`
}

export default function FilesPage() {
  const { files, ensureSeeded, deleteFile } = useFileStore()
  const [uploadOpen, setUploadOpen] = useState(false)
  const [categoryFilter, setCategoryFilter] = useState<'all' | FileCategory>('all')

  useEffect(() => {
    ensureSeeded()
  }, [ensureSeeded])

  const filtered = categoryFilter === 'all'
    ? files
    : files.filter((f) => f.category === categoryFilter)

  const sorted = [...filtered].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Files</h1>
          <p className="text-sm text-slate-500 mt-0.5">Document and file library</p>
        </div>
        <Button onClick={() => setUploadOpen(true)}>
          <Upload className="w-4 h-4 mr-1.5" />
          Upload File
        </Button>
      </div>

      {/* Stage 1 notice */}
      <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg mb-5 text-xs text-amber-700">
        <FolderOpen className="w-4 h-4 flex-shrink-0" />
        Stage 1 — File metadata tracking only. Cloud storage integration (S3, Supabase Storage) is a future module.
      </div>

      {/* KPI chips */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium mb-1">Total Files</p>
          <p className="text-2xl font-bold text-slate-700">{files.length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium mb-1">PDFs</p>
          <p className="text-2xl font-bold text-red-500">{files.filter(f => f.file_type === 'pdf').length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium mb-1">Images</p>
          <p className="text-2xl font-bold text-blue-500">{files.filter(f => f.file_type === 'image').length}</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4">
          <p className="text-xs text-slate-500 font-medium mb-1">Total Size</p>
          <p className="text-2xl font-bold text-slate-700">
            {formatSize(files.reduce((s, f) => s + f.size_kb, 0))}
          </p>
        </div>
      </div>

      {/* Files table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {/* Category tabs */}
        <div className="flex border-b border-slate-100 overflow-x-auto">
          {CATEGORY_TABS.map((tab) => {
            const count = tab.key === 'all' ? files.length : files.filter(f => f.category === tab.key).length
            return (
              <button
                key={tab.key}
                onClick={() => setCategoryFilter(tab.key)}
                className={cn(
                  'flex items-center gap-1.5 px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors',
                  categoryFilter === tab.key
                    ? 'border-navy-700 text-navy-800'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                )}
              >
                {tab.label}
                {count > 0 && (
                  <span className={cn(
                    'text-xs rounded-full px-1.5 py-0.5 font-medium',
                    categoryFilter === tab.key ? 'bg-navy-100 text-navy-700' : 'bg-slate-100 text-slate-500'
                  )}>
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {sorted.length === 0 ? (
          <div className="py-16 text-center text-slate-400">
            <FolderOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No files in this category</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">File</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Category</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Linked To</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Uploaded By</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Size</th>
                  <th className="text-left px-4 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {sorted.map((file) => {
                  const Icon = FILE_ICON[file.file_type]
                  return (
                    <tr key={file.id} className="hover:bg-slate-50 transition-colors group">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0', FILE_ICON_COLOR[file.file_type])}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <span className="font-medium text-slate-800 truncate max-w-64">{file.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', CATEGORY_BADGE[file.category])}>
                          {CATEGORY_LABEL[file.category]}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-600">
                        {file.linked_type ? (
                          <div className="flex items-center gap-1.5">
                            <Tag className="w-3 h-3 text-slate-400" />
                            <span>{LINKED_TYPE_LABEL[file.linked_type]}</span>
                            {file.linked_label && <span className="text-slate-400">— {file.linked_label}</span>}
                          </div>
                        ) : <span className="text-slate-300">—</span>}
                      </td>
                      <td className="px-4 py-3 text-xs text-slate-500">{file.uploaded_by ?? '—'}</td>
                      <td className="px-4 py-3 text-xs text-slate-500">{formatSize(file.size_kb)}</td>
                      <td className="px-4 py-3 text-xs text-slate-400 whitespace-nowrap">
                        {new Date(file.created_at).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => deleteFile(file.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-slate-300 hover:text-red-500 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <UploadFileModal open={uploadOpen} onClose={() => setUploadOpen(false)} />
    </div>
  )
}
