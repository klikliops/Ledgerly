'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

function num(formData: FormData, key: string) {
  const value = formData.get(key)
  return value === null || value === '' ? 0 : Number(value)
}

export async function createMaterial(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('raw_materials').insert({
    user_id: user.id,
    name: String(formData.get('name') ?? ''),
    unit_of_measure: String(formData.get('unit_of_measure') ?? ''),
    unit_cost: num(formData, 'unit_cost'),
    stock_quantity: num(formData, 'stock_quantity'),
    reorder_threshold: num(formData, 'reorder_threshold'),
  })

  if (error) {
    redirect(`/dashboard/materials?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/materials')
}

export async function updateMaterial(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))

  const { error } = await supabase
    .from('raw_materials')
    .update({
      name: String(formData.get('name') ?? ''),
      unit_of_measure: String(formData.get('unit_of_measure') ?? ''),
      unit_cost: num(formData, 'unit_cost'),
      stock_quantity: num(formData, 'stock_quantity'),
      reorder_threshold: num(formData, 'reorder_threshold'),
    })
    .eq('id', id)

  if (error) {
    redirect(`/dashboard/materials/${id}/edit?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/materials')
  redirect('/dashboard/materials')
}

export async function deleteMaterial(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  await supabase.from('raw_materials').delete().eq('id', id)
  revalidatePath('/dashboard/materials')
}
