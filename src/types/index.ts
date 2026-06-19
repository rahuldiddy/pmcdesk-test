export type UserRole =
  | 'super_admin'
  | 'company_admin'
  | 'property_manager'
  | 'leasing_agent'
  | 'maintenance'
  | 'owner'
  | 'tenant'
  | 'vendor'

export interface AuthUser {
  id: string
  email: string
  full_name: string
  avatar_url?: string
  role: UserRole
  company_id: string
  company_name: string
  linked_id?: string
}

export const ROLE_LABELS: Record<UserRole, string> = {
  super_admin: 'Super Admin',
  company_admin: 'Company Admin',
  property_manager: 'Property Manager',
  leasing_agent: 'Leasing Agent',
  maintenance: 'Maintenance',
  owner: 'Owner',
  tenant: 'Tenant',
  vendor: 'Vendor',
}

export const STAFF_ROLES: UserRole[] = [
  'super_admin',
  'company_admin',
  'property_manager',
  'leasing_agent',
  'maintenance',
]

export const MANAGEMENT_ROLES: UserRole[] = [
  'super_admin',
  'company_admin',
  'property_manager',
]

export const ALL_ROLES: UserRole[] = [
  'super_admin',
  'company_admin',
  'property_manager',
  'leasing_agent',
  'maintenance',
  'owner',
  'tenant',
  'vendor',
]

// ─── PROPERTY DOMAIN ──────────────────────────────────────────────────────────

export type PropertyType = 'residential' | 'commercial' | 'mixed'
export type UnitStatus = 'vacant' | 'occupied' | 'notice' | 'maintenance'
export type LeaseStatus = 'active' | 'expired' | 'terminated' | 'upcoming'
export type PaymentStatus = 'paid' | 'partial' | 'late' | 'unpaid'
export type MaintenancePriority = 'low' | 'medium' | 'high' | 'emergency'
export type MaintenanceStatus =
  | 'new'
  | 'assigned'
  | 'in_progress'
  | 'waiting'
  | 'completed'
  | 'cancelled'
export type MaintenanceCategory =
  | 'plumbing'
  | 'electrical'
  | 'hvac'
  | 'appliance'
  | 'structural'
  | 'pest'
  | 'landscaping'
  | 'cleaning'
  | 'general'
  | 'other'

export interface WorkOrder {
  id: string
  company_id: string
  property_id: string
  unit_id?: string
  title: string
  description?: string
  category: MaintenanceCategory
  priority: MaintenancePriority
  status: MaintenanceStatus
  vendor_id?: string
  reported_by?: string
  estimated_cost?: number
  actual_cost?: number
  target_date?: string
  completed_date?: string
  notes?: string
  created_at: string
}
export interface Property {
  id: string
  company_id: string
  name: string
  address: string
  city: string
  state: string
  zip: string
  type: PropertyType
  photo_url?: string
  owner_id?: string
  notes?: string
  created_at: string
}

export interface Unit {
  id: string
  property_id: string
  unit_number: string
  floor?: number
  bedrooms: number
  bathrooms: number
  sqft?: number
  rent_amount: number
  deposit_amount: number
  status: UnitStatus
  tenant_id?: string
  tenant_name?: string
  notes?: string
  created_at: string
}

export interface Owner {
  id: string
  company_id: string
  first_name: string
  last_name: string
  email: string
  phone?: string
  address?: string
  notes?: string
  tags?: string[]
  created_at: string
}

// ─── PEOPLE DOMAIN ────────────────────────────────────────────────────────────

export type TenantStatus = 'active' | 'past' | 'applicant' | 'eviction'
export type VendorTradeType =
  | 'plumbing'
  | 'electrical'
  | 'hvac'
  | 'general'
  | 'landscaping'
  | 'cleaning'
  | 'painting'
  | 'roofing'
  | 'other'
export type ContactLogType = 'note' | 'call' | 'email' | 'sms' | 'visit'

export interface Tenant {
  id: string
  company_id: string
  first_name: string
  last_name: string
  email: string
  phone?: string
  dob?: string
  address?: string
  status: TenantStatus
  unit_id?: string
  property_id?: string
  emergency_contact_name?: string
  emergency_contact_phone?: string
  notes?: string
  tags?: string[]
  created_at: string
}

export interface Vendor {
  id: string
  company_id: string
  company_name: string
  contact_name: string
  trade_type: VendorTradeType
  email: string
  phone?: string
  address?: string
  notes?: string
  created_at: string
}

export interface ContactLog {
  id: string
  company_id: string
  type: ContactLogType
  subject: string
  body?: string
  linked_type: 'tenant' | 'owner' | 'vendor' | 'property'
  linked_id: string
  created_by_name?: string
  created_at: string
}

// ─── FILES DOMAIN ─────────────────────────────────────────────────────────────

export type FileCategory =
  | 'lease'
  | 'invoice'
  | 'photo'
  | 'inspection'
  | 'insurance'
  | 'contract'
  | 'other'

export type FileLinkedType = 'property' | 'tenant' | 'lease' | 'vendor' | 'work_order'

export interface FileRecord {
  id: string
  company_id: string
  name: string
  file_type: 'pdf' | 'image' | 'document' | 'spreadsheet' | 'other'
  category: FileCategory
  size_kb: number
  linked_type?: FileLinkedType
  linked_id?: string
  linked_label?: string
  uploaded_by?: string
  created_at: string
}

// ─── TASKS DOMAIN ─────────────────────────────────────────────────────────────

export type TaskStatus = 'open' | 'in_progress' | 'done'
export type TaskPriority = 'low' | 'medium' | 'high'
export type TaskCategory =
  | 'general'
  | 'maintenance'
  | 'leasing'
  | 'accounting'
  | 'communication'
  | 'inspection'
  | 'other'

export interface Task {
  id: string
  company_id: string
  title: string
  description?: string
  category: TaskCategory
  priority: TaskPriority
  status: TaskStatus
  assignee_name?: string
  due_date?: string
  linked_type?: 'property' | 'tenant' | 'lease' | 'vendor' | 'work_order'
  linked_id?: string
  created_at: string
}

// ─── COMMUNICATIONS DOMAIN ────────────────────────────────────────────────────

export type CommChannel = 'email' | 'sms' | 'phone' | 'portal' | 'letter' | 'in_person'
export type CommDirection = 'inbound' | 'outbound'

export interface CommMessage {
  id: string
  company_id: string
  channel: CommChannel
  direction: CommDirection
  subject: string
  body?: string
  recipient_name?: string
  recipient_type?: 'tenant' | 'owner' | 'vendor' | 'applicant'
  recipient_id?: string
  sent_by?: string
  created_at: string
}

export type TemplateCategory =
  | 'late_payment'
  | 'lease_renewal'
  | 'move_in'
  | 'move_out'
  | 'maintenance_update'
  | 'general'

export interface CommTemplate {
  id: string
  company_id: string
  name: string
  subject: string
  body: string
  category: TemplateCategory
  created_at: string
}

// ─── ACCOUNTING DOMAIN ────────────────────────────────────────────────────────

export type ChargeType = 'rent' | 'deposit' | 'late_fee' | 'utility' | 'misc'
export type PaymentMethod = 'check' | 'cash' | 'ach' | 'portal' | 'other'
export type ExpenseCategory =
  | 'maintenance'
  | 'utilities'
  | 'insurance'
  | 'taxes'
  | 'landscaping'
  | 'cleaning'
  | 'management_fee'
  | 'supplies'
  | 'other'

export interface Charge {
  id: string
  company_id: string
  lease_id: string
  unit_id: string
  tenant_id: string
  type: ChargeType
  amount: number
  due_date: string
  description?: string
  payment_status: PaymentStatus
  created_at: string
}

export interface Payment {
  id: string
  company_id: string
  charge_id: string
  lease_id: string
  tenant_id: string
  amount: number
  payment_date: string
  method: PaymentMethod
  notes?: string
  created_at: string
}

export interface Expense {
  id: string
  company_id: string
  property_id: string
  unit_id?: string
  category: ExpenseCategory
  amount: number
  vendor_id?: string
  date: string
  description?: string
  created_at: string
}

// ─── LEASING DOMAIN ───────────────────────────────────────────────────────────

export type ApplicantStatus =
  | 'inquiry'
  | 'showing'
  | 'applied'
  | 'approved'
  | 'rejected'
  | 'converted'

export interface Applicant {
  id: string
  company_id: string
  unit_id?: string
  property_id?: string
  first_name: string
  last_name: string
  email: string
  phone?: string
  status: ApplicantStatus
  showing_date?: string
  decision_date?: string
  notes?: string
  created_at: string
}

export interface MoveInItem {
  id: string
  label: string
  checked: boolean
}

export interface Lease {
  id: string
  company_id: string
  unit_id: string
  property_id: string
  tenant_id: string
  start_date: string
  end_date: string
  monthly_rent: number
  deposit_amount: number
  status: LeaseStatus
  terms_notes?: string
  move_in_checklist: MoveInItem[]
  created_at: string
}
