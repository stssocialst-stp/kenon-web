import { useQuery } from '@tanstack/react-query'
import { restGet } from '../../api/rest'
import { useAuth } from '../../auth/AuthContext'

/** Backend rule for "Carregar lista" (is_staff or right 208001): GET /api/payroll/beneficiarios/importar/acesso/. */
export function useListUploadAccess(): { allowed: boolean; loading: boolean } {
  const { can, user } = useAuth()
  const hasRight = can('payrollListUpload')
  const q = useQuery({
    queryKey: ['listUploadAccess', user?.id],
    enabled: !!user && !hasRight,
    staleTime: 10 * 60_000,
    queryFn: async () => (await restGet<{ pode_carregar?: boolean }>('/api/payroll/beneficiarios/importar/acesso/').catch(() => null))?.pode_carregar === true,
  })
  return { allowed: hasRight || q.data === true, loading: !hasRight && q.isLoading }
}
