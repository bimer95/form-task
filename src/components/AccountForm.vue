<template>
  <div class="account-form">
    <el-card class="account-card" :class="{ 'invalid': !isValid }">
      <template #header>
        <div class="card-header">
          <span>Учетная запись</span>
          <el-button
            type="danger"
            :icon="Delete"
            circle
            size="small"
            @click="$emit('delete')"
          />
        </div>
      </template>

      <el-form :model="localAccount" label-width="120px" label-position="left">
        <el-form-item label="Метка" :error="labelError">
          <el-input
            v-model="localAccount.label"
            placeholder="Введите метки через ;"
            maxlength="50"
            show-word-limit
            @blur="handleLabelBlur"
          />
          <div class="field-hint">
            В поле вводятся текстовые метки, через знак ;
          </div>
        </el-form-item>

        <el-form-item label="Тип записи" :error="typeError">
          <el-select
            v-model="localAccount.accountType"
            placeholder="Выберите тип записи"
            @change="handleTypeChange"
          >
            <el-option label="LDAP" value="LDAP" />
            <el-option label="Локальная" value="Локальная" />
          </el-select>
        </el-form-item>

        <el-form-item label="Логин" :error="loginError" required>
          <el-input
            v-model="localAccount.login"
            placeholder="Введите логин"
            maxlength="100"
            show-word-limit
            :class="{ 'field-invalid': loginError }"
            @blur="handleLoginBlur"
          />
        </el-form-item>

        <el-form-item
          v-if="localAccount.accountType === 'Локальная'"
          label="Пароль"
          :error="passwordError"
          required
        >
          <el-input
            v-model="passwordValue"
            type="password"
            placeholder="Введите пароль"
            maxlength="100"
            show-word-limit
            :class="{ 'field-invalid': passwordError }"
            show-password
            @blur="handlePasswordBlur"
          />
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { Delete } from '@element-plus/icons-vue'
import type { Account, AccountType } from '@/types/account'

interface Props {
  account: Account
}

const props = defineProps<Props>()
const emit = defineEmits<{
  update: [updates: Partial<Account>]
  delete: []
}>()

const localAccount = ref<Account>({ ...props.account })

const passwordValue = computed({
  get: () => localAccount.value.password || '',
  set: (value: string) => {
    localAccount.value.password = value
  }
})

const labelError = ref('')
const typeError = ref('')
const loginError = ref('')
const passwordError = ref('')

const isValid = computed(() => {
  if (!localAccount.value.login || localAccount.value.login.trim().length === 0) {
    return false
  }
  if (localAccount.value.login.length > 100) {
    return false
  }
  if (localAccount.value.accountType === 'Локальная') {
    const pwd = localAccount.value.password || ''
    if (!pwd || pwd.trim().length === 0) {
      return false
    }
    if (pwd.length > 100) {
      return false
    }
  }
  if (localAccount.value.label && localAccount.value.label.length > 50) {
    return false
  }
  return true
})

watch(() => props.account, (newAccount) => {
  localAccount.value = { ...newAccount }
}, { deep: true })

const validateAndEmit = () => {
  labelError.value = ''
  typeError.value = ''
  loginError.value = ''
  passwordError.value = ''

  let hasErrors = false

  if (localAccount.value.label && localAccount.value.label.length > 50) {
    labelError.value = 'Максимум 50 символов'
    hasErrors = true
  }

  if (!localAccount.value.login || localAccount.value.login.trim().length === 0) {
    loginError.value = 'Логин обязателен для заполнения'
    hasErrors = true
  } else if (localAccount.value.login.length > 100) {
    loginError.value = 'Максимум 100 символов'
    hasErrors = true
  }

  if (localAccount.value.accountType === 'Локальная') {
    const pwd = localAccount.value.password || ''
    if (!pwd || pwd.trim().length === 0) {
      passwordError.value = 'Пароль обязателен для заполнения'
      hasErrors = true
    } else if (pwd.length > 100) {
      passwordError.value = 'Максимум 100 символов'
      hasErrors = true
    }
  }

  const passwordToEmit = localAccount.value.accountType === 'LDAP' 
    ? null 
    : (localAccount.value.password || '')
  
  emit('update', {
    label: localAccount.value.label,
    accountType: localAccount.value.accountType,
    login: localAccount.value.login,
    password: passwordToEmit
  })

  return !hasErrors
}

const handleLabelBlur = () => {
  validateAndEmit()
}

const handleTypeChange = () => {
  if (localAccount.value.accountType === 'LDAP') {
    localAccount.value.password = null
  } else if (localAccount.value.password === null) {
    localAccount.value.password = ''
  }
  validateAndEmit()
}

const handleLoginBlur = () => {
  validateAndEmit()
}

const handlePasswordBlur = () => {
  validateAndEmit()
}
</script>

<style scoped>
.account-form {
  margin-bottom: 20px;
}

.account-card {
  transition: all 0.3s ease;
}

.account-card.invalid {
  border: 2px solid #f56c6c;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.field-hint {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.field-invalid :deep(.el-input__wrapper) {
  box-shadow: 0 0 0 1px #f56c6c inset;
}

:deep(.el-form-item__error) {
  color: #f56c6c;
  font-size: 12px;
  line-height: 1;
  padding-top: 4px;
}
</style>
