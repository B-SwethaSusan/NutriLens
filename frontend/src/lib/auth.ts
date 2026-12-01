import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { api, type User } from './api'

export const TOKEN_KEY = 'nutrilens_token'

export function hasToken(): boolean {
  try {
    return !!localStorage.getItem(TOKEN_KEY)
  } catch {
    return false // storage blocked (e.g. private mode): behave as a guest
  }
}

/** Who is using the app. No token = the shared guest workspace. */
export function useAuth() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const signedIn = hasToken()
  const me = useQuery({
    queryKey: ['me', signedIn],
    queryFn: async () => (await api.get<User>('/auth/me')).data,
    enabled: signedIn,
    staleTime: 5 * 60_000,
  })

  function signOut() {
    try { localStorage.removeItem(TOKEN_KEY) } catch { /* ignore */ }
    queryClient.clear() // never show the previous person's cached data
    navigate('/login')
  }

  return { signedIn, user: me.data ?? null, signOut }
}
