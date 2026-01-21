import dynamic from 'next/dynamic'
import { useMemo, useState, useEffect } from 'react'
import { useReadContract } from 'wagmi'
import { ESCROW_ADDRESS, ESCROW_ABI } from './contract'
import { LoadingSpinner } from '@/components/ui/loading'

export const LazyDashboard = dynamic(() => import('@/components/Dashboard'), {
    loading: () => <LoadingSpinner />,
    ssr: false
  })
  
  // Memoize contract reads
  export const useMemoizedInvoice = (id: number) => {
    return useMemo(() => {
      return useReadContract({
        address: ESCROW_ADDRESS,
        abi: ESCROW_ABI,
        functionName: 'getInvoice',
        args: [BigInt(id)]
      })
    }, [id])
  }
  
  // Debounce user inputs
  export const useDebouncedValue = (value: string, delay: number) => {
    const [debouncedValue, setDebouncedValue] = useState(value)
    
    useEffect(() => {
      const handler = setTimeout(() => setDebouncedValue(value), delay)
      return () => clearTimeout(handler)
    }, [value, delay])
    
    return debouncedValue
  }