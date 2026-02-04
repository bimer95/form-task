<template>
  <div class="accounts-list">
    <div class="header">
      <h1>Управление учетными записями</h1>
      <el-button
        type="primary"
        :icon="Plus"
        @click="handleAddAccount"
      >
        Добавить учетную запись
      </el-button>
    </div>

    <div class="hint-section">
      <el-alert
        title="Подсказка для поля Метка"
        type="info"
        :closable="false"
        show-icon
      >
        <template #default>
          В поле "Метка" можно вводить текстовые метки, разделенные знаком точка с запятой (;).
          Максимальная длина поля - 50 символов.
        </template>
      </el-alert>
    </div>

    <div v-if="accounts.length === 0" class="empty-state">
      <el-empty description="Нет учетных записей. Нажмите кнопку выше, чтобы добавить новую." />
    </div>

    <div v-else class="accounts-container">
      <AccountForm
        v-for="account in accounts"
        :key="account.id"
        :account="account"
        @update="handleUpdateAccount(account.id, $event)"
        @delete="handleDeleteAccount(account.id)"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Plus } from '@element-plus/icons-vue'
import { useAccountsStore } from '@/stores/accounts'
import AccountForm from './AccountForm.vue'
import type { Account } from '@/types/account'

const store = useAccountsStore()

const accounts = computed(() => store.accounts)

const handleAddAccount = () => {
  store.addAccount()
}

const handleUpdateAccount = (id: string, updates: Partial<Account>) => {
  store.updateAccount(id, updates)
}

const handleDeleteAccount = (id: string) => {
  store.deleteAccount(id)
}
</script>

<style scoped>
.accounts-list {
  max-width: 1200px;
  margin: 0 auto;
  padding: 20px;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.header h1 {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.hint-section {
  margin-bottom: 24px;
}

.empty-state {
  margin-top: 40px;
}

.accounts-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}
</style>
