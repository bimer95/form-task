import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { Account, AccountType, LabelItem } from '@/types/account'

export const useAccountsStore = defineStore('accounts', () => {
  const accounts = ref<Account[]>([])

  const loadFromStorage = () => {
    const stored = localStorage.getItem('accounts')
    if (stored) {
      try {
        accounts.value = JSON.parse(stored)
      } catch (e) {
        console.error('Failed to load accounts from storage:', e)
        accounts.value = []
      }
    }
  }

  const saveToStorage = () => {
    localStorage.setItem('accounts', JSON.stringify(accounts.value))
  }

  const parseLabel = (labelString: string): LabelItem[] => {
    if (!labelString.trim()) return []
    return labelString
      .split(';')
      .map(item => item.trim())
      .filter(item => item.length > 0)
      .map(item => ({ text: item }))
  }

  const validateAccount = (account: Account): boolean => {
    if (!account.login || account.login.trim().length === 0) return false
    if (account.login.length > 100) return false
    if (account.accountType === 'Локальная') {
      if (!account.password || account.password.trim().length === 0) return false
      if (account.password.length > 100) return false
    }
    if (account.label && account.label.length > 50) return false
    return true
  }

  const addAccount = () => {
    const newAccount: Account = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      label: '',
      labelArray: [],
      accountType: 'Локальная',
      login: '',
      password: '',
      isValid: false
    }
    accounts.value.push(newAccount)
    saveToStorage()
    return newAccount.id
  }

  const updateAccount = (id: string, updates: Partial<Account>) => {
    const account = accounts.value.find(acc => acc.id === id)
    if (!account) return

    if (updates.label !== undefined) {
      account.label = updates.label
      account.labelArray = parseLabel(updates.label)
    }
    if (updates.accountType !== undefined) {
      account.accountType = updates.accountType
      if (updates.accountType === 'LDAP') {
        account.password = null
      } else if (account.password === null) {
        account.password = ''
      }
    }
    if (updates.login !== undefined) {
      account.login = updates.login
    }
    if (updates.password !== undefined) {
      if (account.accountType === 'LDAP') {
        account.password = null
      } else {
        account.password = updates.password
      }
    }

    account.isValid = validateAccount(account)

    saveToStorage()
  }

  const deleteAccount = (id: string) => {
    const index = accounts.value.findIndex(acc => acc.id === id)
    if (index !== -1) {
      accounts.value.splice(index, 1)
      saveToStorage()
    }
  }

  loadFromStorage()

  return {
    accounts: computed(() => accounts.value),
    addAccount,
    updateAccount,
    deleteAccount,
    validateAccount
  }
})
