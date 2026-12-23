import { useState } from 'react'
import { useStore } from '../store'

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null
  return <p className="error-note">{message}</p>
}

export function SignUpSheet() {
  const store = useStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await store.signUp(name.trim(), email.trim(), password)
      store.closeSheet()
      store.showToast({ message: 'Account created — your likes and folders moved with you' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet">
      <h2>Create your account</h2>
      <p className="note">Free, and it just syncs your likes and folders — browsing never requires one.</p>
      <form onSubmit={submit}>
        <label className="f">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" />
        </label>
        <label className="f">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="f">
          Password
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
          />
        </label>
        <ErrorNote message={error} />
        <button className="go wide" type="submit" disabled={busy}>
          {busy ? 'Creating account…' : 'Create account'}
        </button>
        <button type="button" className="txtb wide" onClick={() => store.openSheet(<SignInSheet />)}>
          I already have an account
        </button>
      </form>
    </div>
  )
}

export function SignInSheet() {
  const store = useStore()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await store.signIn(email.trim(), password)
      store.closeSheet()
      store.showToast({ message: 'Signed in' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet">
      <h2>Welcome back</h2>
      <form onSubmit={submit}>
        <label className="f">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="f">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <ErrorNote message={error} />
        <button className="go wide" type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </button>
        <button type="button" className="txtb wide" onClick={() => store.openSheet(<ForgotPasswordSheet email={email} />)}>
          Forgot password?
        </button>
        <button type="button" className="txtb wide" onClick={() => store.openSheet(<SignUpSheet />)}>
          Create an account
        </button>
      </form>
    </div>
  )
}

export function ForgotPasswordSheet({ email: initialEmail = '' }: { email?: string }) {
  const store = useStore()
  const [email, setEmail] = useState(initialEmail)
  const [error, setError] = useState<string | null>(null)
  const [sent, setSent] = useState(false)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await store.resetPassword(email.trim())
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  if (sent) {
    return (
      <div className="sheet">
        <h2>Check your email</h2>
        <p>
          If an account exists for {email}, a link to choose a new password is on its way. It can take a minute to
          arrive.
        </p>
        <button className="go wide" style={{ marginTop: 20 }} onClick={() => store.closeSheet()}>
          Done
        </button>
      </div>
    )
  }

  return (
    <div className="sheet">
      <h2>Reset your password</h2>
      <p>We'll email you a link to choose a new one.</p>
      <form onSubmit={submit}>
        <label className="f">
          Email
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" />
        </label>
        <ErrorNote message={error} />
        <button className="go wide" type="submit" disabled={busy}>
          {busy ? 'Sending…' : 'Email me a link'}
        </button>
        <button type="button" className="wide" onClick={() => store.closeSheet()}>
          Cancel
        </button>
      </form>
    </div>
  )
}

export function ChangeNameSheet() {
  const store = useStore()
  const [name, setName] = useState(store.state.name)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await store.updateName(name.trim())
      store.closeSheet()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet">
      <h2>Your name</h2>
      <form onSubmit={submit}>
        <label className="f">
          Name
          <input value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </label>
        <ErrorNote message={error} />
        <button className="go wide" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="wide" onClick={() => store.closeSheet()}>
          Cancel
        </button>
      </form>
    </div>
  )
}

export function ChangeEmailSheet() {
  const store = useStore()
  const [newEmail, setNewEmail] = useState(store.user?.email ?? '')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await store.changeEmail(newEmail.trim(), password)
      store.closeSheet()
      store.showToast({ message: 'Email updated' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet">
      <h2>Change email</h2>
      <p className="note">For your security, confirm your current password to change your email.</p>
      <form onSubmit={submit}>
        <label className="f">
          New email
          <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} autoComplete="email" />
        </label>
        <label className="f">
          Current password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <ErrorNote message={error} />
        <button className="go wide" type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Save'}
        </button>
        <button type="button" className="wide" onClick={() => store.closeSheet()}>
          Cancel
        </button>
      </form>
    </div>
  )
}

export function ChangePasswordSheet() {
  const store = useStore()
  const [sent, setSent] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function send() {
    setError(null)
    setBusy(true)
    try {
      await store.sendPasswordChangeEmail()
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet">
      <h2>Change password</h2>
      {sent ? (
        <p>A link to choose a new password is on its way to {store.user?.email}.</p>
      ) : (
        <p>We'll email a link to {store.user?.email} to choose a new password.</p>
      )}
      <ErrorNote message={error} />
      {!sent && (
        <button className="go wide" style={{ marginTop: 12 }} onClick={send} disabled={busy}>
          {busy ? 'Sending…' : 'Email me a link'}
        </button>
      )}
      <button className="wide" onClick={() => store.closeSheet()}>
        {sent ? 'Done' : 'Cancel'}
      </button>
    </div>
  )
}

export function DeleteAccountSheet() {
  const store = useStore()
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError(null)
    setBusy(true)
    try {
      await store.deleteAccount(password)
      store.closeSheet()
      store.showToast({ message: 'Account deleted' })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="sheet">
      <h2>Delete your account?</h2>
      <p>
        This removes your folders, likes and sign-in for good — there's no undo. Confirm your password to continue.
      </p>
      <form onSubmit={submit}>
        <label className="f">
          Password
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />
        </label>
        <ErrorNote message={error} />
        <button className="danger wide" type="submit" disabled={busy}>
          {busy ? 'Deleting…' : 'Delete account'}
        </button>
        <button type="button" className="wide" onClick={() => store.closeSheet()}>
          Cancel
        </button>
      </form>
    </div>
  )
}
