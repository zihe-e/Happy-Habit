import { useState } from 'react'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

interface AddWeightDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  today: string
  onAdd: (data: { weight_kg: number; date: string; note?: string }) => Promise<void>
}

export default function AddWeightDialog({ open, onOpenChange, today, onAdd }: AddWeightDialogProps) {
  const [weight, setWeight] = useState('')
  const [note, setNote] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!weight) return
    setLoading(true)
    await onAdd({ weight_kg: Number(weight), date: today, note: note || undefined })
    setLoading(false)
    setWeight('')
    setNote('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-sm mx-4">
        <DialogHeader>
          <DialogTitle>Log Weight</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div>
            <Label htmlFor="weight">Weight (kg)</Label>
            <Input
              id="weight"
              type="number"
              step="0.1"
              placeholder="68.5"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              required
              className="mt-1"
            />
          </div>
          <div>
            <Label htmlFor="weight-note">Note (optional)</Label>
            <Input
              id="weight-note"
              placeholder="Morning, after workout…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1"
            />
          </div>
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? 'Saving…' : 'Save'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  )
}
