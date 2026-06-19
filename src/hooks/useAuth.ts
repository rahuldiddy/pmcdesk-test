import { useAuthStore } from '@/store/authStore'

export function useAuth() {
  const user = useAuthStore((s) => s.user)
  const isLoading = useAuthStore((s) => s.isLoading)
  const signInDemo = useAuthStore((s) => s.signInDemo)
  const signOut = useAuthStore((s) => s.signOut)

  return {
    user,
    isLoading,
    isAuthenticated: !!user,
    signInDemo,
    signOut,
  }
}
