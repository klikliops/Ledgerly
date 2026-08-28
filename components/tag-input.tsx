'use client'

import { useState } from 'react'
import { X } from 'lucide-react'

export function TagInput({ name, defaultValue = [] }: { name: string; defaultValue?: string[] }) {
  const [tags, setTags] = useState<string[]>(defaultValue)
  const [draft, setDraft] = useState('')

  function commitDraft() {
    const value = draft.trim()
    if (value && !tags.includes(value)) {
      setTags((prev) => [...prev, value])
    }
    setDraft('')
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag))
  }

  return (
    <div>
      <input type="hidden" name={name} value={JSON.stringify(tags)} />
      <div className="flex flex-wrap items-center gap-2 rounded-lg border border-slate-300 px-2 py-2">
        {tags.map((tag) => (
          <span
            key={tag}
            className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
          >
            {tag}
            <button
              type="button"
              onClick={() => removeTag(tag)}
              className="text-slate-400 hover:text-slate-700"
              title={`Remove ${tag}`}
            >
              <X size={12} strokeWidth={2.5} />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              commitDraft()
            } else if (e.key === 'Backspace' && draft === '' && tags.length > 0) {
              removeTag(tags[tags.length - 1])
            }
          }}
          onBlur={commitDraft}
          placeholder={tags.length === 0 ? 'Next.js, TypeScript, ...' : 'Add another'}
          className="min-w-[8rem] flex-1 border-none px-1 py-1 text-sm outline-none"
        />
      </div>
      <p className="mt-1 text-xs text-slate-400">Press Enter or comma to add.</p>
    </div>
  )
}
