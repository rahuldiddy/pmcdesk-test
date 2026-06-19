import { useEffect, useState } from 'react'
import {
  Plus, Mail, MessageSquare, Phone, Globe, FileText, Users,
  ArrowUpRight, ArrowDownLeft, Trash2, Copy, Check,
} from 'lucide-react'
import { useCommunicationsStore } from '@/store/communicationsStore'
import { LogMessageModal } from '@/components/communications/LogMessageModal'
import { Button } from '@/components/ui/Button'
import { cn } from '@/lib/utils'
import type { CommChannel, CommDirection, TemplateCategory } from '@/types'

const CHANNEL_ICON: Record<CommChannel, React.ElementType> = {
  email: Mail,
  sms: MessageSquare,
  phone: Phone,
  portal: Globe,
  letter: FileText,
  in_person: Users,
}

const CHANNEL_LABEL: Record<CommChannel, string> = {
  email: 'Email',
  sms: 'SMS',
  phone: 'Phone',
  portal: 'Portal',
  letter: 'Letter',
  in_person: 'In Person',
}

const CHANNEL_COLOR: Record<CommChannel, string> = {
  email: 'bg-blue-100 text-blue-700',
  sms: 'bg-green-100 text-green-700',
  phone: 'bg-amber-100 text-amber-700',
  portal: 'bg-indigo-100 text-indigo-700',
  letter: 'bg-slate-100 text-slate-600',
  in_person: 'bg-purple-100 text-purple-700',
}

const TEMPLATE_CATEGORY_LABEL: Record<TemplateCategory, string> = {
  late_payment: 'Late Payment',
  lease_renewal: 'Lease Renewal',
  move_in: 'Move-In',
  move_out: 'Move-Out',
  maintenance_update: 'Maintenance',
  general: 'General',
}

const TEMPLATE_CATEGORY_COLOR: Record<TemplateCategory, string> = {
  late_payment: 'bg-red-100 text-red-700',
  lease_renewal: 'bg-blue-100 text-blue-700',
  move_in: 'bg-green-100 text-green-700',
  move_out: 'bg-orange-100 text-orange-700',
  maintenance_update: 'bg-amber-100 text-amber-700',
  general: 'bg-slate-100 text-slate-600',
}

type Tab = 'messages' | 'templates'

export default function CommunicationsPage() {
  const { messages, templates, ensureSeeded, deleteMessage } = useCommunicationsStore()
  const [tab, setTab] = useState<Tab>('messages')
  const [logOpen, setLogOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [expandedId, setExpandedId] = useState<string | null>(null)

  useEffect(() => {
    ensureSeeded()
  }, [ensureSeeded])

  const sortedMessages = [...messages].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  )

  const outboundCount = messages.filter((m) => m.direction === 'outbound').length
  const inboundCount = messages.filter((m) => m.direction === 'inbound').length

  const handleCopyTemplate = (id: string, body: string) => {
    navigator.clipboard.writeText(body).catch(() => {})
    setCopiedId(id)
    setTimeout(() => setCopiedId(null), 2000)
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Communications</h1>
          <p className="text-sm text-slate-500 mt-0.5">Message log and templates</p>
        </div>
        {tab === 'messages' && (
          <Button onClick={() => setLogOpen(true)}>
            <Plus className="w-4 h-4 mr-1.5" />
            Log Message
          </Button>
        )}
      </div>

      {/* Stats chips — messages tab only */}
      {tab === 'messages' && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs text-slate-500 font-medium mb-1">Total Logged</p>
            <p className="text-2xl font-bold text-slate-700">{messages.length}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <ArrowUpRight className="w-3.5 h-3.5 text-blue-500" />
              <p className="text-xs text-slate-500 font-medium">Outbound</p>
            </div>
            <p className="text-2xl font-bold text-blue-600">{outboundCount}</p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center gap-1.5 mb-1">
              <ArrowDownLeft className="w-3.5 h-3.5 text-green-500" />
              <p className="text-xs text-slate-500 font-medium">Inbound</p>
            </div>
            <p className="text-2xl font-bold text-green-600">{inboundCount}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="flex border-b border-slate-100">
          {(['messages', 'templates'] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'flex items-center gap-2 px-5 py-3 text-sm font-medium border-b-2 transition-colors capitalize',
                tab === t
                  ? 'border-navy-700 text-navy-800'
                  : 'border-transparent text-slate-500 hover:text-slate-700'
              )}
            >
              {t === 'messages' ? <MessageSquare className="w-4 h-4" /> : <FileText className="w-4 h-4" />}
              {t === 'messages' ? `Messages (${messages.length})` : `Templates (${templates.length})`}
            </button>
          ))}
        </div>

        {/* Messages tab */}
        {tab === 'messages' && (
          <div>
            {sortedMessages.length === 0 ? (
              <div className="py-16 text-center text-slate-400">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p className="text-sm">No messages logged yet</p>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {sortedMessages.map((msg) => {
                  const Icon = CHANNEL_ICON[msg.channel]
                  const isExpanded = expandedId === msg.id

                  return (
                    <div key={msg.id} className="group hover:bg-slate-50 transition-colors">
                      <div
                        className="flex items-start gap-4 px-5 py-4 cursor-pointer"
                        onClick={() => setExpandedId(isExpanded ? null : msg.id)}
                      >
                        {/* Channel icon */}
                        <div className={cn('w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5', CHANNEL_COLOR[msg.channel])}>
                          <Icon className="w-4 h-4" />
                        </div>

                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="text-xs font-medium text-slate-500">
                              {CHANNEL_LABEL[msg.channel]}
                            </span>
                            <span className={cn(
                              'flex items-center gap-0.5 text-xs font-medium',
                              msg.direction === 'outbound' ? 'text-blue-500' : 'text-green-600'
                            )}>
                              {msg.direction === 'outbound'
                                ? <><ArrowUpRight className="w-3 h-3" />Out</>
                                : <><ArrowDownLeft className="w-3 h-3" />In</>
                              }
                            </span>
                          </div>
                          <p className="text-sm font-medium text-slate-800 truncate">{msg.subject}</p>
                          <p className="text-xs text-slate-400 mt-0.5">
                            {msg.recipient_name && <span>{msg.recipient_name} · </span>}
                            {new Date(msg.created_at).toLocaleDateString('en-US', {
                              month: 'short', day: 'numeric', year: 'numeric',
                            })}
                            {msg.sent_by && <span> · {msg.sent_by}</span>}
                          </p>
                        </div>

                        {/* Delete */}
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteMessage(msg.id) }}
                          className="opacity-0 group-hover:opacity-100 p-1.5 text-slate-300 hover:text-red-500 transition-all flex-shrink-0"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Expanded body */}
                      {isExpanded && msg.body && (
                        <div className="mx-5 mb-4 px-4 py-3 bg-slate-50 rounded-lg border border-slate-200 text-sm text-slate-600 whitespace-pre-wrap leading-relaxed">
                          {msg.body}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Templates tab */}
        {tab === 'templates' && (
          <div className="p-5">
            <div className="mb-4 flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <FileText className="w-4 h-4 text-amber-600 flex-shrink-0" />
              <p className="text-xs text-amber-700">
                Stage 1 — Templates are read-only. Email sending will be available in a future phase with email API integration.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {templates.map((tmpl) => (
                <div key={tmpl.id} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <span className={cn('text-xs px-2 py-0.5 rounded-full font-medium', TEMPLATE_CATEGORY_COLOR[tmpl.category])}>
                        {TEMPLATE_CATEGORY_LABEL[tmpl.category]}
                      </span>
                      <p className="text-sm font-semibold text-slate-800 mt-2">{tmpl.name}</p>
                    </div>
                    <button
                      onClick={() => handleCopyTemplate(tmpl.id, tmpl.body)}
                      className={cn(
                        'flex items-center gap-1 text-xs px-2.5 py-1.5 rounded-lg border transition-colors flex-shrink-0',
                        copiedId === tmpl.id
                          ? 'bg-green-50 text-green-700 border-green-200'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-navy-50 hover:text-navy-700 hover:border-navy-200'
                      )}
                    >
                      {copiedId === tmpl.id ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                      {copiedId === tmpl.id ? 'Copied!' : 'Copy'}
                    </button>
                  </div>
                  <p className="text-xs text-slate-500 font-medium mb-1">Subject:</p>
                  <p className="text-xs text-slate-600 mb-3 bg-slate-50 rounded px-2 py-1.5">{tmpl.subject}</p>
                  <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">{tmpl.body}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <LogMessageModal open={logOpen} onClose={() => setLogOpen(false)} />
    </div>
  )
}
