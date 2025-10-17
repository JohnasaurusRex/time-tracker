'use client'

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { toast } from 'sonner'

export default function Invoices() {
  const queryClient = useQueryClient()

  const { data: weeks, isLoading } = useQuery({
    queryKey: ['weeks'],
    queryFn: () => fetch('/api/weeks').then(r => r.json())
  })

  const sendInvoiceMutation = useMutation({
    mutationFn: (week: any) => fetch('/api/invoice', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        weekRange: `${format(new Date(week.startDate), 'MMM d')} – ${format(new Date(week.endDate), 'MMM d, yyyy')}`,
        totalHours: week.totalHours
      })
    }).then(r => r.json()),
    onSuccess: () => {
      toast.success('Invoice sent successfully')
    }
  })

  return (
    <div className="p-4">
      <h1 className="text-2xl font-bold mb-4">Invoices</h1>
      {isLoading ? <p>Loading...</p> : (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Week Range</TableHead>
              <TableHead>Total Hours</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.isArray(weeks) && weeks.map((week: any) => (
              <TableRow key={week.id}>
                <TableCell>{format(new Date(week.startDate), 'MMM d')} – {format(new Date(week.endDate), 'MMM d, yyyy')}</TableCell>
                <TableCell>{week.totalHours}</TableCell>
                <TableCell>
                  <Button onClick={() => sendInvoiceMutation.mutate(week)}>Send Invoice</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </div>
  )
}