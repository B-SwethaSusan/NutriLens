import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { LockKeyhole, Mail, Sparkles, UserRound } from 'lucide-react'
import { authRequest } from '../lib/api'
import { Button, Input } from '../components/ui'

function AuthShell({ children, title, description, footer }: { children: React.ReactNode; title: string; description: string; footer: React.ReactNode }) {
  return <div className="grid min-h-screen bg-paper lg:grid-cols-[1.05fr_1fr]">
    <div className="relative hidden overflow-hidden bg-sage-700 p-12 text-white lg:flex lg:flex-col">
      <div className="absolute -right-32 -top-32 h-96 w-96 rounded-full bg-sage-500/30" />
      <div className="absolute bottom-8 left-12 h-48 w-48 rounded-full bg-citrus/20 blur-3xl" />
      <div className="relative flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Sparkles size={21} /></div><span className="font-bold">NutriLens</span></div>
      <div className="relative mt-auto max-w-lg">
        <p className="serif text-5xl leading-tight">Your AI dietitian,<br /><span className="text-citrus">grounded</span> in trusted sources.</p>
        <p className="mt-6 max-w-sm text-sm leading-7 text-white/70">Diet plans, food-photo nutrition, progress tracking and home remedies — with your own data kept private to your account.</p>
        <div className="mt-12 flex flex-wrap gap-3 text-xs text-white/65">
          <span className="rounded-full border border-white/20 px-3 py-2">Private progress history</span>
          <span className="rounded-full border border-white/20 px-3 py-2">Indian food nutrition</span>
          <span className="rounded-full border border-white/20 px-3 py-2">Cited answers</span>
        </div>
      </div>
    </div>
    <div className="flex items-center justify-center p-6 sm:p-12">
      <div className="w-full max-w-md">
        <div className="mb-10 flex items-center gap-3 lg:hidden"><div className="grid h-10 w-10 place-items-center rounded-xl bg-sage-700 text-white"><Sparkles size={20} /></div><span className="font-bold">NutriLens</span></div>
        <p className="mb-3 text-xs font-bold uppercase tracking-[0.2em] text-sage-600">Your private nutrition workspace</p>
        <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-ink/55">{description}</p>
        <div className="mt-8">{children}</div>
        <p className="mt-8 text-center text-sm text-ink/55">{footer}</p>
        <div className="mt-6 rounded-xl border border-sage-100 bg-white p-4 text-center text-xs leading-5 text-ink/55">
          Just want to look around? <Link to="/" className="font-bold text-sage-700 hover:underline">Continue as guest</Link>
          <span className="mt-1 block text-ink/40">Guest mode is shared by all guests, so don't enter personal health details there.</span>
        </div>
      </div>
    </div>
  </div>
}

function Field({ label, icon: Icon, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { label: string; icon: typeof Mail }) {
  return <label className="mb-4 block"><span className="mb-2 block text-xs font-bold text-ink/70">{label}</span><span className="relative block"><Icon className="absolute left-3 top-3 text-ink/35" size={17} /><Input className="pl-10" {...props} /></span></label>
}

/** After signing in/up: drop any cached guest data and go back where the person was. */
function useFinishAuth() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from || '/'
  return () => { queryClient.clear(); navigate(from, { replace: true }) }
}

export function LoginPage() {
  const finish = useFinishAuth()
  const [params] = useSearchParams()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    try { await authRequest('/login', { email, password }); finish() }
    catch (err: any) { setError(err.response?.data?.detail || 'Unable to sign in. Check your connection and try again.') }
    finally { setLoading(false) }
  }
  return <AuthShell title="Welcome back." description="Sign in to see your diet plan, progress history and chats." footer={<>New here? <Link className="font-bold text-sage-700 hover:underline" to="/signup">Create a free account</Link></>}>
    {params.get('expired') && <p className="mb-4 rounded-xl bg-amber-50 px-3 py-2 text-sm text-amber-800">Your session has expired. Please sign in again — your data is safe.</p>}
    <form onSubmit={submit}>
      <Field label="Email address" icon={Mail} type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" />
      <Field label="Password" icon={LockKeyhole} type="password" autoComplete="current-password" required value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
      {error && <p className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button className="w-full" disabled={loading}>{loading ? 'Signing in…' : 'Sign in'}</Button>
    </form>
  </AuthShell>
}

export function SignupPage() {
  const finish = useFinishAuth()
  const [form, setForm] = useState({ full_name: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    try { await authRequest('/signup', form); finish() }
    catch (err: any) {
      const detail = err.response?.data?.detail
      setError(typeof detail === 'string' ? detail : 'Unable to create account. Check the details and try again.')
    }
    finally { setLoading(false) }
  }
  return <AuthShell title="Create your account." description="Your health profile, progress history and chats stay private and are saved for next time." footer={<>Already have an account? <Link className="font-bold text-sage-700 hover:underline" to="/login">Sign in</Link></>}>
    <form onSubmit={submit}>
      <Field label="Your name" icon={UserRound} autoComplete="name" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} placeholder="e.g. Swetha" />
      <Field label="Email address" icon={Mail} type="email" autoComplete="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" />
      <Field label="Password" icon={LockKeyhole} type="password" autoComplete="new-password" minLength={8} required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="At least 8 characters" />
      {error && <p className="mb-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
      <Button className="w-full" disabled={loading}>{loading ? 'Creating account…' : 'Create account'}</Button>
    </form>
  </AuthShell>
}
