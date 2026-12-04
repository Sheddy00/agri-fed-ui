// Types alignés sur les DTO de l'API agri-fed (dates au format AAAA-MM-JJ).

export type Position = 'PRESIDENT' | 'VICE_PRESIDENT' | 'TREASURER' | 'SECRETARY' | 'CONFIRMED' | 'JUNIOR'
export type Gender = 'M' | 'F'
export type MembershipStatus = 'ACTIVE' | 'RESIGNED'
export type FeeFrequency = 'MONTHLY' | 'ANNUALLY' | 'PUNCTUALLY'
export type FeeStatus = 'ACTIVE' | 'INACTIVE'
export type AccountType = 'CASH' | 'BANK' | 'MOBILE_MONEY'
export type PaymentMethod = 'CASH' | 'BANK' | 'MOBILE_MONEY'
export type MobileProvider = 'ORANGE_MONEY' | 'MVOLA' | 'AIRTEL_MONEY'
export type TransactionType = 'CREDIT' | 'DEBIT'
export type ActivityType = 'GENERAL_ASSEMBLY' | 'JUNIOR_TRAINING' | 'EXCEPTIONAL'
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'EXCUSED'
export type Role = 'ADMIN' | 'VIEWER'

export interface User {
  username: string
  role: Role
}

export interface LoginResponse {
  accessToken: string
  tokenType: string
  expiresIn: number
  expiresAt: string
  user: User
}

export interface Member {
  id: string
  lastName: string
  firstName: string
  birthDate: string | null
  gender: Gender | null
  address: string | null
  job: string | null
  phone: string | null
  email: string | null
  collectivityId: string
  position: Position
  joinDate: string
  status: MembershipStatus
}

export interface Collectivity {
  id: string
  number: number | null
  name: string | null
  city: string
  specialty: string
  creationDate: string
  members: Member[]
}

export interface FederationStatistics {
  collectivityId: string
  number: number | null
  name: string | null
  from: string
  to: string
  activeMembersCount: number
  upToDateMembersCount: number
  upToDateMembersPercentage: number | null
  newMembersCount: number
  globalAttendanceRate: number | null
}

export interface MemberStatistics {
  memberId: string
  lastName: string
  firstName: string
  position: Position
  dueAmount: number
  collectedAmount: number
  potentialUnpaidAmount: number
  upToDate: boolean
  attendanceRate: number | null
}

export interface CollectivityStatistics {
  collectivityId: string
  number: number | null
  name: string | null
  from: string
  to: string
  members: MemberStatistics[]
}

export interface MembershipFee {
  id: string
  collectivityId: string
  label: string
  status: FeeStatus
  frequency: FeeFrequency
  eligibleSince: string
  amount: number
}

export interface FinancialAccount {
  id: string
  collectivityId: string
  type: AccountType
  holderName: string | null
  provider: MobileProvider | null
  phoneNumber: string | null
  bankName: string | null
  accountNumber: string | null
  balance: number
  at: string
}

export interface Transaction {
  id: string
  collectivityId: string
  memberId: string | null
  accountId: string
  amount: number
  type: TransactionType
  method: PaymentMethod | null
  label: string | null
  createdAt: string
}

export interface Payment {
  id: string
  memberId: string
  collectivityId: string
  accountId: string
  amount: number
  method: PaymentMethod
  paymentDate: string
}

export interface Activity {
  id: string
  collectivityId: string
  label: string
  type: ActivityType
  date: string
  attendanceMandatory: boolean
  targetPosition: Position | null
}

export interface Attendance {
  id: string
  activityId: string
  memberId: string
  lastName: string
  firstName: string
  status: AttendanceStatus
  reason: string | null
  visitor: boolean
}

// ---------- Corps des requêtes d'écriture ----------

export interface CreatePayment {
  amount: number
  accountId: string
  method?: PaymentMethod
  paymentDate?: string
}

export interface FoundingMember {
  existingMemberId: string
  position: Position
}

export interface CreateCollectivity {
  id?: string
  city: string
  specialty: string
  creationDate: string
  foundingMembers: FoundingMember[]
}

export interface CreateMember {
  collectivityId: string
  lastName: string
  firstName: string
  birthDate: string
  gender: Gender
  address: string
  job: string
  phone: string
  email: string
  joinDate: string
  sponsors: { memberId: string; relationship: string }[]
  payments: CreatePayment[]
}

export interface CreateFee {
  label: string
  frequency: FeeFrequency
  eligibleSince: string
  amount: number
  status: FeeStatus
}

export interface CreateActivity {
  label: string
  type: ActivityType
  date: string
  attendanceMandatory: boolean
  targetPosition?: Position | null
}

export interface CreateAttendance {
  memberId: string
  status: AttendanceStatus
  reason?: string
}
