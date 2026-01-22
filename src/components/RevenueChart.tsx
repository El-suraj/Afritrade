'use client'

import { BarChart3 } from 'lucide-react'

interface ChartData {
  label: string
  revenue: number
  fees: number
}

interface RevenueChartProps {
  data: ChartData[]
  title?: string
}

export default function RevenueChart({ data, title = "Revenue Chart" }: RevenueChartProps) {
  const maxValue = Math.max(...data.map(d => d.revenue))
  
  return (
    <div className="bg-white/5 backdrop-blur rounded-lg border border-white/10 p-6">
      <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
        <BarChart3 className="w-5 h-5 text-green-400" />
        {title}
      </h3>
      
      <div className="h-64 flex items-end justify-between gap-2">
        {data.map((item, idx) => {
          const revenueHeight = (item.revenue / maxValue) * 100
          const feesHeight = (item.fees / maxValue) * 100
          
          return (
            <div key={idx} className="flex-1 flex flex-col items-center gap-2">
              <div className="w-full flex gap-1 items-end" style={{ height: '200px' }}>
                <div 
                  className="flex-1 bg-gradient-to-t from-green-500 to-green-400 rounded-t hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ height: `${revenueHeight}%` }}
                  title={`Revenue: ${item.revenue.toLocaleString()}`}
                />
                <div 
                  className="flex-1 bg-gradient-to-t from-blue-500 to-blue-400 rounded-t hover:opacity-80 transition-opacity cursor-pointer"
                  style={{ height: `${feesHeight}%` }}
                  title={`Fees Saved: ${item.fees.toLocaleString()}`}
                />
              </div>
              <div className="text-xs text-gray-400 font-medium">{item.label}</div>
            </div>
          )
        })}
      </div>
      
      <div className="flex justify-center gap-6 mt-6">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-300">Revenue</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-300">Fees Saved</span>
        </div>
      </div>
    </div>
  )
}