'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import { Header } from '@/components/layout/Header'
import { Sidebar } from '@/components/layout/Sidebar'
import { BottomNav } from '@/components/layout/BottomNav'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog'
import { useEffect } from 'react'

export default function AccountSettingsPage() {
  const { user, loading, signOut } = useAuth()
  const router = useRouter()
  const supabase = createClient()

  // Email change state
  const [newEmail, setNewEmail] = useState('')
  const [emailLoading, setEmailLoading] = useState(false)
  const [emailMessage, setEmailMessage] = useState('')
  const [emailError, setEmailError] = useState('')

  // Password change state
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [passwordLoading, setPasswordLoading] = useState(false)
  const [passwordMessage, setPasswordMessage] = useState('')
  const [passwordError, setPasswordError] = useState('')

  // Account deletion state
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [deleteConfirmEmail, setDeleteConfirmEmail] = useState('')
  const [deleteLoading, setDeleteLoading] = useState(false)
  const [deleteError, setDeleteError] = useState('')

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login')
    }
  }, [user, loading, router])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-muted-foreground">読み込み中...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  const handleEmailChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailError('')
    setEmailMessage('')
    setEmailLoading(true)
    try {
      const { error } = await supabase.auth.updateUser(
        { email: newEmail },
        { emailRedirectTo: `${window.location.origin}/settings/account` }
      )
      if (error) throw error
      setEmailMessage('確認メールを送信しました。現在のメールアドレスと新しいメールアドレスの両方で確認してください。')
      setNewEmail('')
    } catch (err) {
      setEmailError(err instanceof Error ? err.message : 'メールアドレスの変更に失敗しました')
    } finally {
      setEmailLoading(false)
    }
  }

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    setPasswordMessage('')

    if (newPassword !== confirmPassword) {
      setPasswordError('新しいパスワードが一致しません')
      return
    }
    if (newPassword.length < 6) {
      setPasswordError('パスワードは6文字以上で入力してください')
      return
    }

    setPasswordLoading(true)
    try {
      // Verify current password
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: user.email!,
        password: currentPassword,
      })
      if (signInError) {
        setPasswordError('現在のパスワードが正しくありません')
        return
      }

      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      await signOut()
      router.push('/login?message=password-changed')
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'パスワードの変更に失敗しました')
    } finally {
      setPasswordLoading(false)
    }
  }

  const handleDeleteAccount = async () => {
    setDeleteError('')
    if (deleteConfirmEmail !== user.email) {
      setDeleteError('メールアドレスが一致しません')
      return
    }
    setDeleteLoading(true)
    try {
      const { data: { session } } = await supabase.auth.getSession()
      const res = await fetch(`${process.env.NEXT_PUBLIC_SUPABASE_URL}/functions/v1/delete-user`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${session?.access_token}`,
          'Content-Type': 'application/json',
        },
      })
      if (!res.ok) {
        const body = await res.json()
        throw new Error(body.error || 'アカウントの削除に失敗しました')
      }
      await signOut()
      router.push('/login')
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'アカウントの削除に失敗しました')
      setDeleteLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 p-4 md:p-6 pb-20 md:pb-6">
          <div className="max-w-2xl mx-auto">
            <div className="flex items-center gap-2 mb-6">
              <Link href="/settings" className="text-muted-foreground hover:text-foreground">
                設定
              </Link>
              <span className="text-muted-foreground">/</span>
              <h1 className="text-2xl font-bold">アカウント</h1>
            </div>

            <div className="space-y-6">
              {/* Email change */}
              <Card>
                <CardHeader>
                  <CardTitle>メールアドレスの変更</CardTitle>
                  <CardDescription>
                    現在: {user.email}
                    <br />
                    変更後、現在と新しいメールアドレスの両方で確認が必要です。
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleEmailChange} className="space-y-4">
                    {emailMessage && (
                      <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-md text-sm">
                        {emailMessage}
                      </div>
                    )}
                    {emailError && (
                      <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                        {emailError}
                      </div>
                    )}
                    <div className="space-y-2">
                      <label htmlFor="new-email" className="block text-sm font-medium">
                        新しいメールアドレス
                      </label>
                      <Input
                        id="new-email"
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="new@example.com"
                      />
                    </div>
                    <Button type="submit" disabled={emailLoading}>
                      {emailLoading ? '送信中...' : '確認メールを送信'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Password change */}
              <Card>
                <CardHeader>
                  <CardTitle>パスワードの変更</CardTitle>
                  <CardDescription>
                    セキュリティのため、現在のパスワードを入力してから変更してください。
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handlePasswordChange} className="space-y-4">
                    {passwordMessage && (
                      <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-md text-sm">
                        {passwordMessage}
                      </div>
                    )}
                    {passwordError && (
                      <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                        {passwordError}
                      </div>
                    )}
                    <div className="space-y-2">
                      <label htmlFor="current-password" className="block text-sm font-medium">
                        現在のパスワード
                      </label>
                      <Input
                        id="current-password"
                        type="password"
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="現在のパスワード"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="new-password" className="block text-sm font-medium">
                        新しいパスワード
                      </label>
                      <Input
                        id="new-password"
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="6文字以上"
                      />
                    </div>
                    <div className="space-y-2">
                      <label htmlFor="confirm-password" className="block text-sm font-medium">
                        新しいパスワード（確認）
                      </label>
                      <Input
                        id="confirm-password"
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="もう一度入力"
                      />
                    </div>
                    <Button type="submit" disabled={passwordLoading}>
                      {passwordLoading ? '変更中...' : 'パスワードを変更'}
                    </Button>
                  </form>
                </CardContent>
              </Card>

              {/* Account deletion */}
              <Card className="border-destructive/50">
                <CardHeader>
                  <CardTitle className="text-destructive">アカウントの削除</CardTitle>
                  <CardDescription>
                    アカウントを削除すると、すべてのノートとデータが完全に消去されます。この操作は取り消せません。
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button variant="destructive" onClick={() => setDeleteDialogOpen(true)}>
                    アカウントを削除
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>

      <BottomNav />

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>アカウントを削除しますか？</AlertDialogTitle>
            <AlertDialogDescription>
              この操作は取り消せません。すべてのノートとデータが完全に削除されます。
              <br />
              確認のため、メールアドレス（{user.email}）を入力してください。
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="px-6 pb-2 space-y-2">
            {deleteError && (
              <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                {deleteError}
              </div>
            )}
            <Input
              type="email"
              value={deleteConfirmEmail}
              onChange={(e) => setDeleteConfirmEmail(e.target.value)}
              placeholder={user.email}
            />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button variant="outline" disabled={deleteLoading}>
                キャンセル
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                variant="destructive"
                onClick={handleDeleteAccount}
                disabled={deleteLoading || deleteConfirmEmail !== user.email}
              >
                {deleteLoading ? '削除中...' : '削除する'}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
