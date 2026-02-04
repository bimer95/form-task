export type AccountType = 'LDAP' | 'Локальная'

export interface LabelItem {
  text: string
}

export interface Account {
  id: string
  label: string // Raw string input (semicolon-separated)
  labelArray: LabelItem[] // Parsed array
  accountType: AccountType
  login: string
  password: string | null
  isValid: boolean
}
