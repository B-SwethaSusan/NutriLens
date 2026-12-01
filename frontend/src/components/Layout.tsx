import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { Camera, ChefHat, ChevronLeft, ChevronRight, LayoutDashboard, LogOut, MessageCircle, Salad, Settings, Sparkles, TrendingUp, UserRound } from 'lucide-react'
import { useAuth } from '../lib/auth'
import { cn } from '../lib/utils'

const links = [
  { to: '/', label: 'Overview', icon: LayoutDashboard },
  { to: '/diet-plan', label: 'Diet Plan', icon: Salad },
  { to: '/progress', label: 'Progress', icon: TrendingUp },
  { to: '/food-photo', label: 'Food Photo', icon: Camera },
  { to: '/remedies', label: 'Home Remedies', icon: ChefHat },
  { to: '/workspace', label: 'Documents & Chat', icon: MessageCircle },
  { to: '/settings', label: 'Settings', icon: Settings },
]

export function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const auth = useAuth()
  const location = useLocation()
  const displayName = auth.user?.full_name || auth.user?.email || 'Your account'
  return <div className="min-h-screen bg-paper text-ink">
    <aside className={cn('fixed inset-y-0 left-0 z-20 hidden border-r border-sage-100 bg-white/90 p-4 backdrop-blur transition-all lg:flex lg:flex-col', collapsed ? 'w-20' : 'w-64')}>
      <div className="mb-10 flex items-center gap-3 px-2"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-sage-700 text-white"><Sparkles size={20} /></div>{!collapsed && <div><p className="font-bold tracking-tight">NutriLens</p><p className="text-[11px] text-ink/45">your document dietitian</p></div>}</div>
      <nav className="space-y-1">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} title={label} className={({ isActive }) => cn('flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold transition', isActive ? 'bg-sage-100 text-sage-700' : 'text-ink/50 hover:bg-sage-50 hover:text-ink', collapsed && 'justify-center')}>{({ isActive }) => <><Icon size={19} strokeWidth={isActive ? 2.4 : 1.8} />{!collapsed && label}</>}</NavLink>)}</nav>
      <div className="mt-auto space-y-2"><button onClick={() => setCollapsed(!collapsed)} className="hidden w-full items-center justify-center rounded-xl p-2 text-ink/40 hover:bg-sage-50 lg:flex">{collapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}</button>{auth.signedIn
        ? <div className={cn('flex items-center gap-3 rounded-xl bg-sage-50 p-3', collapsed && 'flex-col justify-center p-2')}><div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-citrus text-sm font-bold uppercase text-white">{displayName.charAt(0)}</div>{!collapsed && <div className="min-w-0 flex-1"><p className="truncate text-xs font-bold">{displayName}</p><p className="truncate text-[11px] text-ink/45">Private account</p></div>}<button onClick={auth.signOut} title="Sign out" className="rounded-lg p-1.5 text-ink/45 hover:bg-white hover:text-ink"><LogOut size={16} /></button></div>
        : <Link to="/login" state={{ from: location.pathname }} className={cn('flex items-center gap-3 rounded-xl bg-sage-50 p-3 hover:bg-sage-100', collapsed && 'justify-center p-2')}><div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-sage-700"><UserRound size={16} /></div>{!collapsed && <div className="min-w-0"><p className="truncate text-xs font-bold">Guest (shared)</p><p className="truncate text-[11px] text-sage-700">Sign in to save privately</p></div>}</Link>}</div>
    </aside>
    <main className={cn('min-h-screen transition-all lg:pl-64', collapsed && 'lg:pl-20')}><div className="mx-auto max-w-7xl p-5 pb-28 sm:p-8 sm:pb-28 lg:pb-8"><AccountBar signedIn={auth.signedIn} name={displayName} onSignOut={auth.signOut} from={location.pathname} /><Outlet /></div></main>
    <div className="fixed inset-x-0 bottom-0 z-30 flex justify-around border-t border-sage-100 bg-white p-2 lg:hidden">{links.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to} end={to === '/'} className={({ isActive }) => cn('flex flex-col items-center gap-1 px-3 py-1 text-[10px] font-semibold', isActive ? 'text-sage-700' : 'text-ink/40')}><Icon size={19} />{label}</NavLink>)}</div>
  </div>
}

/** Guests: a clear notice on every page that their data is shared, with a
 *  way to get a private account. Signed-in users on phones: who they are +
 *  sign out (on desktop that lives in the sidebar). */
function AccountBar({ signedIn, name, onSignOut, from }: { signedIn: boolean; name: string; onSignOut: () => void; from: string }) {
  if (signedIn) return <div className="mb-5 flex items-center justify-between gap-3 rounded-xl bg-sage-50 px-4 py-2.5 text-xs lg:hidden">
    <span className="min-w-0 truncate text-ink/60">Signed in as <span className="font-bold text-ink">{name}</span></span>
    <button onClick={onSignOut} className="flex shrink-0 items-center gap-1.5 font-semibold text-sage-700"><LogOut size={14} />Sign out</button>
  </div>
  return <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm sm:flex-row sm:items-center sm:justify-between">
    <p className="leading-6 text-amber-900"><span className="font-bold">You're using the shared guest workspace.</span> Anything saved here (profile, progress, chats) is visible to other guests. Create a free account to keep your data private and see your progress history next time.</p>
    <div className="flex shrink-0 gap-2">
      <Link to="/signup" state={{ from }} className="rounded-xl bg-sage-700 px-4 py-2 text-xs font-semibold text-white hover:bg-sage-600">Create free account</Link>
      <Link to="/login" state={{ from }} className="rounded-xl bg-white px-4 py-2 text-xs font-semibold text-sage-700 hover:bg-sage-100">Sign in</Link>
    </div>
  </div>
}

export function PageHeader({ eyebrow, title, description, action }: { eyebrow?: string; title: string; description?: string; action?: React.ReactNode }) { return <header className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-sage-600">{eyebrow || 'Workspace'}</p><h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>{description && <p className="mt-2 max-w-xl text-sm leading-6 text-ink/55">{description}</p>}</div>{action}</header> }
