import { useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { RouterProvider } from 'react-router'
import { ForbiddenError, UnauthenticatedError } from '../api/client'
import { AuthProvider } from '../auth/AuthContext'
import { Toaster } from '../ui/toast'
import { createRouter } from './router'

export function makeQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        refetchOnWindowFocus: false,
        retry: (count, err) => !(err instanceof UnauthenticatedError || err instanceof ForbiddenError) && count < 2,
      },
    },
  })
}

export function App() {
  const [queryClient] = useState(makeQueryClient)
  const [router] = useState(createRouter)
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <RouterProvider router={router} />
        <Toaster />
      </AuthProvider>
    </QueryClientProvider>
  )
}
