import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { ArrowLeft, Mail, Phone, MapPin, Pencil, Trash2 } from 'lucide-react'
import { usePeopleStore } from '@/store/peopleStore'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { VendorModal } from '@/components/people/VendorModal'
import { ContactLogSection } from '@/components/people/ContactLogSection'
import { cn } from '@/lib/utils'
import type { VendorTradeType } from '@/types'

const TRADE_LABEL: Record<VendorTradeType, string> = {
  plumbing: 'Plumbing',
  electrical: 'Electrical',
  hvac: 'HVAC',
  general: 'General Contractor',
  landscaping: 'Landscaping',
  cleaning: 'Cleaning',
  painting: 'Painting',
  roofing: 'Roofing',
  other: 'Other',
}

const TRADE_BADGE: Record<VendorTradeType, string> = {
  plumbing: 'bg-blue-100 text-blue-700',
  electrical: 'bg-yellow-100 text-yellow-700',
  hvac: 'bg-cyan-100 text-cyan-700',
  general: 'bg-slate-100 text-slate-700',
  landscaping: 'bg-green-100 text-green-700',
  cleaning: 'bg-violet-100 text-violet-700',
  painting: 'bg-pink-100 text-pink-700',
  roofing: 'bg-orange-100 text-orange-700',
  other: 'bg-slate-100 text-slate-600',
}

export default function VendorDetailPage() {
  const { vendorId } = useParams<{ vendorId: string }>()
  const navigate = useNavigate()
  const { getVendorById, deleteVendor, ensureSeeded } = usePeopleStore()
  const [editOpen, setEditOpen] = useState(false)

  useEffect(() => { ensureSeeded() }, [ensureSeeded])

  const vendor = getVendorById(vendorId ?? '')

  if (!vendor) {
    return (
      <div className="p-6 text-center">
        <p className="text-slate-500">Vendor not found.</p>
        <Button className="mt-4" variant="outline" onClick={() => navigate('/app/vendors')}>
          Back to Vendors
        </Button>
      </div>
    )
  }

  const handleDelete = () => {
    if (confirm(`Delete vendor ${vendor.company_name}? This cannot be undone.`)) {
      deleteVendor(vendor.id)
      navigate('/app/vendors')
    }
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-slate-500 mb-4">
        <Link to="/app/vendors" className="hover:text-navy-700 transition-colors flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" />
          Vendors
        </Link>
        <span>/</span>
        <span className="text-slate-700 font-medium">{vendor.company_name}</span>
      </div>

      <div className="grid grid-cols-3 gap-6">
        {/* Left: Profile card */}
        <div className="col-span-1 space-y-4">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="bg-navy-800 h-20" />
            <div className="px-5 pb-5">
              <div className="-mt-8 mb-3">
                <Avatar name={vendor.company_name} size="xl" className="ring-4 ring-white" />
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h1 className="text-xl font-bold text-slate-900">{vendor.company_name}</h1>
                  <span
                    className={cn(
                      'inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium mt-1',
                      TRADE_BADGE[vendor.trade_type]
                    )}
                  >
                    {TRADE_LABEL[vendor.trade_type]}
                  </span>
                </div>
                <div className="flex gap-1 mt-1">
                  <button
                    onClick={() => setEditOpen(true)}
                    className="p-1.5 text-slate-400 hover:text-navy-700 hover:bg-slate-100 rounded"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={handleDelete}
                    className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Contact info */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Contact</h2>
            <div className="space-y-2.5 text-sm">
              <div className="text-slate-600 font-medium">{vendor.contact_name}</div>
              <div className="flex items-center gap-2 text-slate-600">
                <Mail className="h-4 w-4 text-slate-400 shrink-0" />
                <a href={`mailto:${vendor.email}`} className="hover:text-navy-700 truncate">
                  {vendor.email}
                </a>
              </div>
              {vendor.phone && (
                <div className="flex items-center gap-2 text-slate-600">
                  <Phone className="h-4 w-4 text-slate-400 shrink-0" />
                  {vendor.phone}
                </div>
              )}
              {vendor.address && (
                <div className="flex items-start gap-2 text-slate-600">
                  <MapPin className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                  {vendor.address}
                </div>
              )}
            </div>
          </div>

          {vendor.notes && (
            <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-2">
              <h2 className="text-sm font-semibold text-slate-700 uppercase tracking-wide">Notes</h2>
              <p className="text-sm text-slate-600 whitespace-pre-line">{vendor.notes}</p>
            </div>
          )}
        </div>

        {/* Right: Contact history */}
        <div className="col-span-2">
          <div className="bg-white border border-slate-200 rounded-xl p-6">
            <ContactLogSection linkedType="vendor" linkedId={vendor.id} />
          </div>
        </div>
      </div>

      <VendorModal open={editOpen} onClose={() => setEditOpen(false)} vendor={vendor} />
    </div>
  )
}
