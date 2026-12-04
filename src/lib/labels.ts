import type {
  AccountType,
  ActivityType,
  AttendanceStatus,
  FeeFrequency,
  FeeStatus,
  Gender,
  MobileProvider,
  PaymentMethod,
  Position,
} from '../api/types'

export const POSITIONS: Record<Position, string> = {
  PRESIDENT: 'Président',
  VICE_PRESIDENT: 'Vice-président',
  TREASURER: 'Trésorier',
  SECRETARY: 'Secrétaire',
  CONFIRMED: 'Membre confirmé',
  JUNIOR: 'Junior',
}

export const POSITION_ORDER: Position[] = ['PRESIDENT', 'VICE_PRESIDENT', 'TREASURER', 'SECRETARY', 'CONFIRMED', 'JUNIOR']

export const FREQUENCIES: Record<FeeFrequency, string> = {
  MONTHLY: 'Mensuelle',
  ANNUALLY: 'Annuelle',
  PUNCTUALLY: 'Ponctuelle',
}

export const FEE_STATUSES: Record<FeeStatus, string> = { ACTIVE: 'Active', INACTIVE: 'Inactive' }

export const ACCOUNT_TYPES: Record<AccountType, string> = {
  CASH: 'Caisse',
  BANK: 'Banque',
  MOBILE_MONEY: 'Mobile money',
}

export const PAYMENT_METHODS: Record<PaymentMethod, string> = {
  CASH: 'Espèces',
  BANK: 'Virement',
  MOBILE_MONEY: 'Mobile money',
}

export const PROVIDERS: Record<MobileProvider, string> = {
  ORANGE_MONEY: 'Orange Money',
  MVOLA: 'MVola',
  AIRTEL_MONEY: 'Airtel Money',
}

export const ACTIVITY_TYPES: Record<ActivityType, string> = {
  GENERAL_ASSEMBLY: 'Assemblée générale',
  JUNIOR_TRAINING: 'Formation des juniors',
  EXCEPTIONAL: 'Activité exceptionnelle',
}

export const ATTENDANCE: Record<AttendanceStatus, string> = {
  PRESENT: 'Présent',
  ABSENT: 'Absent',
  EXCUSED: 'Excusé',
}

export const GENDERS: Record<Gender, string> = { M: 'Homme', F: 'Femme' }
