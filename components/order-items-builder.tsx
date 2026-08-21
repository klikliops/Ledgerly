'use client'

import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'

type Product = {
  id: string
  name: string
  selling_price: number
}

type LineItem = {
  finished_product_id: string
  quantity_sold: number
  unit_price: number
}

export function OrderItemsBuilder({ products }: { products: Product[] }) {
  const [items, setItems] = useState<LineItem[]>(
    products.length > 0
      ? [{ finished_product_id: products[0].id, quantity_sold: 1, unit_price: products[0].selling_price }]
      : []
  )

  function updateItem(index: number, patch: Partial<LineItem>) {
    setItems((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  }

  function addItem() {
    if (products.length === 0) return
    setItems((prev) => [
      ...prev,
      { finished_product_id: products[0].id, quantity_sold: 1, unit_price: products[0].selling_price },
    ])
  }

  function removeItem(index: number) {
    setItems((prev) => prev.filter((_, i) => i !== index))
  }

  const total = items.reduce((sum, item) => sum + item.quantity_sold * item.unit_price, 0)

  if (products.length === 0) {
    return (
      <p className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
        Add a finished product before creating an order.
      </p>
    )
  }

  return (
    <div className="space-y-3">
      <input type="hidden" name="items" value={JSON.stringify(items)} />

      {items.map((item, index) => (
        <div key={index} className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 p-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Product</label>
            <select
              value={item.finished_product_id}
              onChange={(e) => {
                const product = products.find((p) => p.id === e.target.value)
                updateItem(index, {
                  finished_product_id: e.target.value,
                  unit_price: product?.selling_price ?? item.unit_price,
                })
              }}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            >
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Quantity</label>
            <input
              type="number"
              min="1"
              step="1"
              value={item.quantity_sold}
              onChange={(e) => updateItem(index, { quantity_sold: Number(e.target.value) })}
              className="w-24 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-600">Unit price</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={item.unit_price}
              onChange={(e) => updateItem(index, { unit_price: Number(e.target.value) })}
              className="w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => removeItem(index)}
            className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-red-50 hover:text-red-600"
            title="Remove"
          >
            <Trash2 size={15} strokeWidth={2} />
          </button>
        </div>
      ))}

      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={addItem}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 hover:underline"
        >
          <Plus size={15} strokeWidth={2} />
          Add line item
        </button>
        <p className="text-sm text-slate-500">
          Total: <span className="font-semibold text-slate-900">${total.toFixed(2)}</span>
        </p>
      </div>
    </div>
  )
}
