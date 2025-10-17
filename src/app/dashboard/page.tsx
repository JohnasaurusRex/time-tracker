'use client'

import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { format } from 'date-fns'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import * as z from 'zod'
import { useAppStore } from '@/lib/store'
import { Button } from '@/components/ui/button'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { toast } from 'sonner'

const weekSchema = z.object({
  startDate: z.string(),
  endDate: z.string(),
})

const logSchema = z.object({
  date: z.string(),
  commitMessage: z.string(),
  notes: z.string().optional(),
  renderedHours: z.number().min(0),
})

export default function Dashboard() {
  const { selectedWeekId, setSelectedWeekId } = useAppStore()
  const queryClient = useQueryClient()
  const [addWeekOpen, setAddWeekOpen] = useState(false)
  const [addLogOpen, setAddLogOpen] = useState(false)

  const { data: weeks, isLoading: weeksLoading } = useQuery({
    queryKey: ['weeks'],
    queryFn: () => fetch('/api/weeks').then(r => r.json())
  })

  const { data: logs, isLoading: logsLoading } = useQuery({
    queryKey: ['logs', selectedWeekId],
    queryFn: () => selectedWeekId ? fetch(`/api/days?weekId=${selectedWeekId}`).then(r => r.json()) : [],
    enabled: !!selectedWeekId
  })

  const selectedWeek = Array.isArray(weeks) ? weeks.find((w: any) => w.id === selectedWeekId) : null

  const addWeekForm = useForm<z.infer<typeof weekSchema>>({
    resolver: zodResolver(weekSchema),
    defaultValues: { startDate: '', endDate: '' }
  })

  const addLogForm = useForm<z.infer<typeof logSchema>>({
    resolver: zodResolver(logSchema),
    defaultValues: { date: '', commitMessage: '', notes: '', renderedHours: 0 }
  })

  const addWeekMutation = useMutation({
    mutationFn: (data: { startDate: Date, endDate: Date }) =>
      fetch('/api/weeks', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeks'] })
      setAddWeekOpen(false)
      addWeekForm.reset()
      toast.success('Week added successfully')
    }
  })

  const addLogMutation = useMutation({
    mutationFn: (data: any) =>
      fetch('/api/days', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, weekId: selectedWeekId }) }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['logs', selectedWeekId] })
      queryClient.invalidateQueries({ queryKey: ['weeks'] })
      setAddLogOpen(false)
      addLogForm.reset()
      toast.success('Log added successfully')
    }
  })

  const generateSummaryMutation = useMutation({
    mutationFn: () => fetch('/api/summary', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ weekId: selectedWeekId }) }).then(r => r.json()),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['weeks'] })
      toast.success('Summary generated')
    }
  })

  const sendInvoiceMutation = useMutation({
    mutationFn: () => fetch('/api/invoice', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ weekRange: `${format(new Date(selectedWeek.startDate), 'MMM d')} – ${format(new Date(selectedWeek.endDate), 'MMM d, yyyy')}`, totalHours: selectedWeek.totalHours }) }).then(r => r.json()),
    onSuccess: () => {
      toast.success('Invoice sent successfully')
    }
  })

  const onAddWeek = (data: z.infer<typeof weekSchema>) => {
    addWeekMutation.mutate({ startDate: new Date(data.startDate), endDate: new Date(data.endDate) })
  }

  const onAddLog = (data: z.infer<typeof logSchema>) => {
    addLogMutation.mutate(data)
  }

  return (
    <div className="flex h-screen">
      <aside className="w-64 bg-gray-100 p-4">
        <h2 className="text-lg font-bold mb-4">Navigation</h2>
        <nav>
          <ul>
            <li><a href="/dashboard" className="block py-2">Dashboard</a></li>
            <li><a href="/invoices" className="block py-2">Invoices</a></li>
          </ul>
        </nav>
        <Dialog open={addWeekOpen} onOpenChange={setAddWeekOpen}>
          <DialogTrigger asChild>
            <Button className="mt-4">Add Week</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Week</DialogTitle>
            </DialogHeader>
            <Form {...addWeekForm}>
              <form onSubmit={addWeekForm.handleSubmit(onAddWeek)} className="space-y-4">
                <FormField control={addWeekForm.control} name="startDate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={addWeekForm.control} name="endDate" render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <Button type="submit">Add Week</Button>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </aside>
      <main className="flex-1 p-4">
        <h1 className="text-2xl font-bold mb-4">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h2 className="text-xl font-semibold mb-2">Weeks</h2>
            {weeksLoading ? <p>Loading...</p> : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Start Date</TableHead>
                    <TableHead>End Date</TableHead>
                    <TableHead>Total Hours</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {Array.isArray(weeks) && weeks.map((week: any) => (
                    <TableRow key={week.id} onClick={() => setSelectedWeekId(week.id)} className="cursor-pointer">
                      <TableCell>{format(new Date(week.startDate), 'MMM d, yyyy')}</TableCell>
                      <TableCell>{format(new Date(week.endDate), 'MMM d, yyyy')}</TableCell>
                      <TableCell>{week.totalHours}</TableCell>
                      <TableCell>
                        <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); setSelectedWeekId(week.id) }}>Select</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
          {selectedWeek && (
            <div>
              <h2 className="text-xl font-semibold mb-2">Daily Logs for {format(new Date(selectedWeek.startDate), 'MMM d')} – {format(new Date(selectedWeek.endDate), 'MMM d, yyyy')}</h2>
              <Button onClick={() => generateSummaryMutation.mutate()} className="mb-2">Generate AI Summary</Button>
              <Button onClick={() => sendInvoiceMutation.mutate()} className="mb-2 ml-2">Send Invoice</Button>
              {selectedWeek.aiSummary && (
                <div className="mb-4 p-4 bg-gray-50 rounded">
                  <h3 className="font-semibold">AI Summary</h3>
                  <pre className="whitespace-pre-wrap">{selectedWeek.aiSummary}</pre>
                </div>
              )}
              <Dialog open={addLogOpen} onOpenChange={setAddLogOpen}>
                <DialogTrigger asChild>
                  <Button className="mb-2">Add Daily Log</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Add Daily Log</DialogTitle>
                  </DialogHeader>
                  <Form {...addLogForm}>
                    <form onSubmit={addLogForm.handleSubmit(onAddLog)} className="space-y-4">
                      <FormField control={addLogForm.control} name="date" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Date</FormLabel>
                          <FormControl>
                            <Input type="date" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={addLogForm.control} name="commitMessage" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Commit Message</FormLabel>
                          <FormControl>
                            <Textarea {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={addLogForm.control} name="notes" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Notes</FormLabel>
                          <FormControl>
                            <Textarea {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <FormField control={addLogForm.control} name="renderedHours" render={({ field }) => (
                        <FormItem>
                          <FormLabel>Rendered Hours</FormLabel>
                          <FormControl>
                            <Input type="number" step="0.5" {...field} onChange={(e) => field.onChange(parseFloat(e.target.value))} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )} />
                      <Button type="submit">Add Log</Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
              {logsLoading ? <p>Loading logs...</p> : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Date</TableHead>
                      <TableHead>Commit Message</TableHead>
                      <TableHead>Notes</TableHead>
                      <TableHead>Hours</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {Array.isArray(logs) && logs.map((log: any) => (
                      <TableRow key={log.id}>
                        <TableCell>{format(new Date(log.date), 'MMM d (EEE)')}</TableCell>
                        <TableCell>{log.commitMessage}</TableCell>
                        <TableCell>{log.notes}</TableCell>
                        <TableCell>{log.renderedHours}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}