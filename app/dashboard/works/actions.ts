'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { WorkStatus } from '@/types/database.types'
import type { SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database.types'

function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

async function uniqueSlug(
  supabase: SupabaseClient<Database>,
  base: string,
  excludeId?: string
) {
  const root = base || 'work'
  let candidate = root
  let n = 2

  // Bounded loop — a real title collision chain this long would be unusual.
  for (let i = 0; i < 50; i++) {
    let query = supabase.from('works').select('id').eq('slug', candidate)
    if (excludeId) query = query.neq('id', excludeId)
    const { data } = await query.maybeSingle()
    if (!data) return candidate
    candidate = `${root}-${n++}`
  }
  return `${root}-${Date.now()}`
}

function parseTags(formData: FormData): string[] {
  try {
    const raw = JSON.parse(String(formData.get('tech_stack') ?? '[]'))
    return Array.isArray(raw) ? raw.filter((t) => typeof t === 'string') : []
  } catch {
    return []
  }
}

function fieldsFromForm(formData: FormData) {
  return {
    title: String(formData.get('title') ?? ''),
    summary: String(formData.get('summary') ?? ''),
    description: String(formData.get('description') ?? ''),
    tech_stack: parseTags(formData),
    repo_url: String(formData.get('repo_url') ?? '') || null,
    demo_url: String(formData.get('demo_url') ?? '') || null,
    cover_image_url: String(formData.get('cover_image_url') ?? '') || null,
    status: String(formData.get('status') ?? 'shipped') as WorkStatus,
    featured: formData.get('featured') === 'on',
    published: formData.get('published') === 'on',
  }
}

export async function createWork(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const fields = fieldsFromForm(formData)
  const requestedSlug = String(formData.get('slug') ?? '').trim()
  const slugBase = slugify(requestedSlug || fields.title)
  const slug = await uniqueSlug(supabase, slugBase)

  const { error } = await supabase.from('works').insert({
    user_id: user.id,
    slug,
    ...fields,
  })

  if (error) {
    redirect(`/dashboard/works/new?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/works')
  revalidatePath('/')
  redirect('/dashboard/works')
}

export async function updateWork(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))

  const fields = fieldsFromForm(formData)
  const requestedSlug = slugify(String(formData.get('slug') ?? ''))
  const slug = await uniqueSlug(supabase, requestedSlug || slugify(fields.title), id)

  const { error } = await supabase
    .from('works')
    .update({ slug, ...fields })
    .eq('id', id)

  if (error) {
    redirect(`/dashboard/works/${id}/edit?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/works')
  revalidatePath('/')
  redirect('/dashboard/works')
}

export async function deleteWork(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  await supabase.from('works').delete().eq('id', id)
  revalidatePath('/dashboard/works')
  revalidatePath('/')
}

export async function togglePublished(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  const published = formData.get('published') === 'true'
  await supabase.from('works').update({ published: !published }).eq('id', id)
  revalidatePath('/dashboard/works')
  revalidatePath('/')
}

export async function toggleFeatured(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  const featured = formData.get('featured') === 'true'
  await supabase.from('works').update({ featured: !featured }).eq('id', id)
  revalidatePath('/dashboard/works')
  revalidatePath('/')
}
