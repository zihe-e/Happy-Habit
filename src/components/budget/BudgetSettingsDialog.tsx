import { useState, useId } from 'react'
import { Settings, Plus, Trash2, ChevronDown, GripVertical } from 'lucide-react'
import {
  DndContext,
  closestCenter,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core'
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { useBudgetSettingsStore, type BudgetSettings } from '@/store/budgetSettingsStore'
import { useAuthStore } from '@/store/authStore'
import type { CategorySetting } from '@/lib/database.types'

const PALETTE = [
  '#ef4444', '#f97316', '#eab308', '#22c55e',
  '#14b8a6', '#3b82f6', '#8b5cf6', '#ec4899',
  '#0891b2', '#16a34a', '#ca8a04', '#94a3b8',
]

type CategoryItem = CategorySetting & { id: string }

function toItems(cats: CategorySetting[], prefix: string): CategoryItem[] {
  return cats.map((c, i) => ({ ...c, id: `${prefix}-${i}-${c.name}` }))
}

function SortableCategoryRow({
  item,
  expanded,
  onToggleExpand,
  onUpdate,
  onRemove,
}: {
  item: CategoryItem
  expanded: boolean
  onToggleExpand: () => void
  onUpdate: (patch: Partial<CategorySetting>) => void
  onRemove: () => void
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: item.id,
  })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  }

  return (
    <div ref={setNodeRef} style={style}>
      <div className="flex items-center gap-2 py-1">
        {/* Drag handle */}
        <button
          type="button"
          className="text-slate-300 hover:text-slate-500 cursor-grab active:cursor-grabbing touch-none"
          {...attributes}
          {...listeners}
        >
          <GripVertical size={14} />
        </button>

        {/* Color dot — click to expand color picker */}
        <button
          type="button"
          onClick={onToggleExpand}
          className="h-6 w-6 rounded-full shrink-0 hover:scale-110 transition-transform"
          style={{ backgroundColor: item.color }}
          title="Change color"
        />

        <Input
          value={item.name}
          onChange={(e) => onUpdate({ name: e.target.value })}
          placeholder="Category name"
          className="flex-1 h-7 text-sm border-0 border-b border-slate-200 rounded-none px-0 focus-visible:ring-0 focus-visible:border-slate-400 bg-transparent"
        />

        <button
          type="button"
          onClick={onToggleExpand}
          className="text-slate-300 hover:text-slate-500 transition-colors"
        >
          <ChevronDown
            size={14}
            className={`transition-transform ${expanded ? 'rotate-180' : ''}`}
          />
        </button>

        <button
          type="button"
          onClick={onRemove}
          className="text-slate-300 hover:text-red-400 transition-colors"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {/* Inline color picker */}
      {expanded && (
        <div className="flex gap-1.5 flex-wrap pl-10 pb-2">
          {PALETTE.map((color) => (
            <button
              key={color}
              type="button"
              onClick={() => onUpdate({ color })}
              className={`h-5 w-5 rounded-full transition-transform ${
                item.color === color
                  ? 'ring-2 ring-offset-1 ring-slate-400 scale-110'
                  : 'hover:scale-105'
              }`}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      )}
    </div>
  )
}

function CategoryList({
  categories,
  listId,
  onChange,
}: {
  categories: CategorySetting[]
  listId: string
  onChange: (cats: CategorySetting[]) => void
}) {
  const [expandedId, setExpandedId] = useState<string | null>(null)
  const [items, setItems] = useState<CategoryItem[]>(() => toItems(categories, listId))

  // Sync items when categories prop changes from outside (e.g. dialog open)
  const [prevCategories, setPrevCategories] = useState(categories)
  if (categories !== prevCategories) {
    setPrevCategories(categories)
    setItems(toItems(categories, listId))
    setExpandedId(null)
  }

  const push = (next: CategoryItem[]) => {
    setItems(next)
    onChange(next.map(({ name, color }) => ({ name, color })))
  }

  const update = (id: string, patch: Partial<CategorySetting>) => {
    push(items.map((it) => (it.id === id ? { ...it, ...patch } : it)))
  }

  const remove = (id: string) => {
    setExpandedId(null)
    push(items.filter((it) => it.id !== id))
  }

  const add = () => {
    const newItem: CategoryItem = { id: `${listId}-new-${Date.now()}`, name: '', color: '#94a3b8' }
    const next = [...items, newItem]
    push(next)
    setExpandedId(newItem.id)
  }

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 5 } })
  )

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    if (!over || active.id === over.id) return
    const oldIndex = items.findIndex((it) => it.id === active.id)
    const newIndex = items.findIndex((it) => it.id === over.id)
    push(arrayMove(items, oldIndex, newIndex))
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={items.map((it) => it.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-0">
          {items.map((item) => (
            <SortableCategoryRow
              key={item.id}
              item={item}
              expanded={expandedId === item.id}
              onToggleExpand={() => setExpandedId(expandedId === item.id ? null : item.id)}
              onUpdate={(patch) => update(item.id, patch)}
              onRemove={() => remove(item.id)}
            />
          ))}
        </div>
      </SortableContext>

      <button
        type="button"
        onClick={add}
        className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 mt-2 transition-colors"
      >
        <Plus size={12} />
        Add category
      </button>
    </DndContext>
  )
}

export default function BudgetSettingsDialog() {
  const [open, setOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const { settings, saveSettings } = useBudgetSettingsStore()
  const user = useAuthStore((s) => s.user)
  const dialogId = useId()

  const [local, setLocal] = useState<BudgetSettings>(settings)

  const handleOpen = (isOpen: boolean) => {
    if (isOpen) {
      setLocal(settings)
      setError(null)
    }
    setOpen(isOpen)
  }

  const handleSave = async () => {
    if (!user) return
    setSaving(true)
    setError(null)
    try {
      await saveSettings(user.id, local)
      setOpen(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed to save. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Settings size={16} />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-sm max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Budget Settings</DialogTitle>
        </DialogHeader>

        <div className="space-y-5 mt-2">
          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Expense Categories
            </Label>
            <CategoryList
              listId={`${dialogId}-expense`}
              categories={local.expenseCategories}
              onChange={(cats) => setLocal((prev) => ({ ...prev, expenseCategories: cats }))}
            />
          </div>

          <div className="border-t border-slate-100" />

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Income Categories
            </Label>
            <CategoryList
              listId={`${dialogId}-income`}
              categories={local.incomeCategories}
              onChange={(cats) => setLocal((prev) => ({ ...prev, incomeCategories: cats }))}
            />
          </div>

          <div className="border-t border-slate-100" />

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Deposit Categories
            </Label>
            <CategoryList
              listId={`${dialogId}-deposit`}
              categories={local.depositCategories}
              onChange={(cats) => setLocal((prev) => ({ ...prev, depositCategories: cats }))}
            />
          </div>

          <div className="border-t border-slate-100" />

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Debt Categories
            </Label>
            <CategoryList
              listId={`${dialogId}-debt`}
              categories={local.debtCategories}
              onChange={(cats) => setLocal((prev) => ({ ...prev, debtCategories: cats }))}
            />
          </div>

          <div className="border-t border-slate-100" />

          <div className="space-y-1">
            <Label className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
              Stock Categories
            </Label>
            <CategoryList
              listId={`${dialogId}-stock`}
              categories={local.stockCategories}
              onChange={(cats) => setLocal((prev) => ({ ...prev, stockCategories: cats }))}
            />
          </div>

          <div className="border-t border-slate-100" />

          <div className="flex items-center gap-3">
            <Label htmlFor="monthly-limit" className="text-sm text-slate-700 whitespace-nowrap">
              Monthly limit
            </Label>
            <div className="flex items-center gap-1 flex-1">
              <span className="text-sm text-slate-400">{local.currencySymbol}</span>
              <Input
                id="monthly-limit"
                type="number"
                min="0"
                step="1"
                placeholder="No limit"
                value={local.monthlyLimit ?? ''}
                onChange={(e) =>
                  setLocal((prev) => ({
                    ...prev,
                    monthlyLimit: e.target.value === '' ? null : parseFloat(e.target.value),
                  }))
                }
                className="h-8 text-sm"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <Label htmlFor="currency-symbol" className="text-sm text-slate-700 whitespace-nowrap">
              Currency symbol
            </Label>
            <Input
              id="currency-symbol"
              type="text"
              maxLength={3}
              placeholder="$"
              value={local.currencySymbol}
              onChange={(e) => setLocal((prev) => ({ ...prev, currencySymbol: e.target.value }))}
              className="h-8 text-sm w-16"
            />
          </div>

          {error && <p className="text-xs text-red-500">{error}</p>}

          <div className="flex justify-end gap-2 pt-1">
            <Button type="button" variant="outline" size="sm" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="button" size="sm" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
