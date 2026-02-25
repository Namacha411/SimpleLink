'use client'

import { useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/contexts/AuthContext'
import { createClient } from '@/lib/supabase'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  )
}

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const flashMessage = searchParams.get('message') === 'password-changed'
    ? 'パスワードを変更しました。新しいパスワードでログインしてください。'
    : null

  const [showReset, setShowReset] = useState(false)
  const [resetEmail, setResetEmail] = useState('')
  const [resetLoading, setResetLoading] = useState(false)
  const [resetMessage, setResetMessage] = useState('')
  const [resetError, setResetError] = useState('')

  /**
   * Handle form submission
   * @param e - Form event
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(email, password)
      router.push('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ログインに失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setResetError('')
    setResetMessage('')
    setResetLoading(true)
    try {
      const supabase = createClient()
      const { error } = await supabase.auth.resetPasswordForEmail(resetEmail, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      setResetMessage('パスワードリセットメールを送信しました。メールをご確認ください。')
      setResetEmail('')
    } catch (err) {
      setResetError(err instanceof Error ? err.message : 'メールの送信に失敗しました')
    } finally {
      setResetLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full p-8">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold mb-2">SimpleLink</h1>
          <p className="text-muted-foreground">個人用ナレッジベース</p>
        </div>

        <div className="bg-card border border-border rounded-lg p-6">
          {!showReset ? (
            <>
              <h2 className="text-xl font-semibold text-center mb-6">
                ログイン
              </h2>

              <form className="space-y-4" onSubmit={handleSubmit}>
                {flashMessage && (
                  <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-md text-sm">
                    {flashMessage}
                  </div>
                )}
                {error && (
                  <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">{error}</div>
                )}

                <div className="space-y-2">
                  <label htmlFor="email" className="block text-sm font-medium">
                    メールアドレス
                  </label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="email@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <label htmlFor="password" className="block text-sm font-medium">
                    パスワード
                  </label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="パスワード"
                  />
                  <div className="text-right">
                    <button
                      type="button"
                      onClick={() => setShowReset(true)}
                      className="text-sm text-blue-500 hover:text-blue-600"
                    >
                      パスワードを忘れた方
                    </button>
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                >
                  {loading ? 'ログイン中...' : 'ログイン'}
                </Button>

                <p className="text-center text-sm text-muted-foreground">
                  アカウントをお持ちでない方は{' '}
                  <Link href="/signup" className="text-blue-500 hover:text-blue-600 font-medium">
                    新規登録
                  </Link>
                </p>
              </form>
            </>
          ) : (
            <>
              <h2 className="text-xl font-semibold text-center mb-6">
                パスワードリセット
              </h2>

              <form className="space-y-4" onSubmit={handleResetPassword}>
                {resetMessage && (
                  <div className="bg-green-500/10 text-green-600 dark:text-green-400 p-3 rounded-md text-sm">
                    {resetMessage}
                  </div>
                )}
                {resetError && (
                  <div className="bg-destructive/10 text-destructive p-3 rounded-md text-sm">
                    {resetError}
                  </div>
                )}

                <div className="space-y-2">
                  <label htmlFor="reset-email" className="block text-sm font-medium">
                    メールアドレス
                  </label>
                  <Input
                    id="reset-email"
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="email@example.com"
                  />
                </div>

                <Button
                  type="submit"
                  disabled={resetLoading}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white"
                >
                  {resetLoading ? '送信中...' : 'リセットメールを送信'}
                </Button>

                <p className="text-center text-sm">
                  <button
                    type="button"
                    onClick={() => { setShowReset(false); setResetMessage(''); setResetError('') }}
                    className="text-blue-500 hover:text-blue-600"
                  >
                    ログインに戻る
                  </button>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

