import type { SupabaseClient } from '@supabase/supabase-js'

export const googleRedirect = 'sweatsmart://login'

type Browser = (url: string, redirect: string) => Promise<{ type: string; url?: string }>
type Auth = Pick<SupabaseClient['auth'], 'signInWithOAuth' | 'exchangeCodeForSession'>

export async function googleLogin(auth: Auth, open: Browser): Promise<string> {
  const failure = 'Google sign-in failed. Try again or use email and password.'
  try {
    const { data, error } = await auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: googleRedirect,
        skipBrowserRedirect: true,
        queryParams: { prompt: 'select_account' },
      },
    })
    if (error || !data.url) return failure
    const result = await open(data.url, googleRedirect)
    if (result.type === 'cancel' || result.type === 'dismiss') return ''
    if (result.type !== 'success' || !result.url?.startsWith(googleRedirect + '?')) return failure
    const params = new URL(result.url).searchParams
    if (params.get('error') === 'access_denied') return 'Google sign-in was cancelled.'
    const codes = params.getAll('code')
    if (params.has('error') || codes.length !== 1 || !codes[0]) return failure
    const exchange = await auth.exchangeCodeForSession(codes[0])
    return exchange.error || !exchange.data.session ? failure : ''
  } catch {
    return failure
  }
}
