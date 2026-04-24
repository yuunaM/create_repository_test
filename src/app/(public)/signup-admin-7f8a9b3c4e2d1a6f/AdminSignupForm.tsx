'use client'

import { z } from 'zod'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signup } from '@/serverActions/auth'
import { notifications } from '@mantine/notifications'
import { signUpSchema } from '~/schema/auth'

// Mantine のコンポーネント
import {
  Button,
  TextInput,
  PasswordInput,
  Title,
  Stack,
  Text,
  Box,
  Alert,
  Select
} from '@mantine/core'
import { IconAlertCircle } from '@tabler/icons-react'

// 管理者サインアップ用のZodスキーマ（既存のサインアップスキーマを拡張）
const adminSignupSchema = signUpSchema.extend({
  role: z.enum(['USER', 'ADMIN'])
})
type AdminSignupFormData = z.infer<typeof adminSignupSchema>

export function AdminSignupForm() {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isSubmitting }
  } = useForm<AdminSignupFormData>({
    resolver: zodResolver(
      adminSignupSchema
    ) as unknown as Resolver<AdminSignupFormData>,
    defaultValues: {
      role: 'ADMIN'
    }
  })

  const selectedRole = watch('role')

  const onSignupSubmit = async (data: AdminSignupFormData) => {
    const result = await signup(data)
    if (result?.error) {
      // ユーザーが既に存在する場合のエラーチェック
      if (
        result.error.includes('already') ||
        result.error.includes('User already registered') ||
        result.error.includes('duplicate key') ||
        result.error.includes('already exists') ||
        result.error.includes('user_already_exists')
      ) {
        notifications.show({
          title: 'エラー',
          message: 'このメールアドレスは既に登録されています',
          color: 'red'
        })
      } else {
        notifications.show({
          title: 'エラー',
          message: '登録に失敗しました。もう一度お試しください',
          color: 'red'
        })
      }
    }
  }

  return (
    <Box>
      <Title order={2} mb="lg">
        管理者アカウント作成
      </Title>

      <Alert
        icon={<IconAlertCircle size="1rem" />}
        title="管理者権限について"
        color="blue"
        mb="xl"
      >
        このページは管理者アカウントを作成するための特別なページです。
        通常のユーザーには公開しないでください。
      </Alert>

      <Stack gap="1rem">
        <Box>
          <TextInput
            label="名前"
            placeholder="管理者名"
            {...register('name')}
            error={errors.name?.message}
            disabled={isSubmitting}
          />
        </Box>
        <Box>
          <TextInput
            label="メールアドレス"
            placeholder="admin@example.com"
            {...register('email')}
            error={errors.email?.message}
            disabled={isSubmitting}
          />
        </Box>
        <Box>
          <PasswordInput
            label="パスワード"
            placeholder="セキュアなパスワード"
            {...register('password')}
            error={errors.password?.message}
            disabled={isSubmitting}
          />
        </Box>
        <Box>
          <Select
            label="権限レベル"
            placeholder="権限を選択"
            data={[
              { value: 'USER', label: '一般ユーザー' },
              { value: 'ADMIN', label: '管理者' }
            ]}
            value={selectedRole}
            onChange={(value) => setValue('role', value as 'USER' | 'ADMIN')}
            disabled={isSubmitting}
            description="管理者権限を付与する場合は「管理者」を選択"
          />
        </Box>
        <Button
          onClick={handleSubmit(onSignupSubmit)}
          loading={isSubmitting}
          variant="filled"
          color="red"
          size="md"
          fullWidth
        >
          管理者アカウントを作成
        </Button>
      </Stack>

      <Text size="xs" c="dimmed" mt="xl" ta="center">
        このURLは予測不能なものです。第三者に共有しないでください。
      </Text>
    </Box>
  )
}
