'use client'

import { Download } from 'lucide-react'

interface ExportButtonProps {
  data: any[]
  filename: string
  format: 'csv' | 'json'
}

export default function ExportButton({ data, filename, format }: ExportButtonProps) {
  const handleExport = () => {
    if (format === 'csv') {
      const headers = Object.keys(data[0])
      const rows = data.map(item => Object.values(item).join(','))
      const csv = [headers.join(','), ...rows].join('\n')
      
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${filename}.csv`
      a.click()
      URL.revokeObjectURL(url)
    } else {
      const json = JSON.stringify(data, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${filename}.json`
      a.click()
      URL.revokeObjectURL(url)
    }
  }

  return (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg font-medium transition-colors"
    >
      <Download className="w-4 h-4" />
      Export {format.toUpperCase()}
    </button>
  )
}