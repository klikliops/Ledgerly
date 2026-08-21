'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

function num(formData: FormData, key: string) {
  const value = formData.get(key)
  return value === null || value === '' ? 0 : Number(value)
}

export async function createProduct(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { error } = await supabase.from('finished_products').insert({
    user_id: user.id,
    name: String(formData.get('name') ?? ''),
    selling_price: num(formData, 'selling_price'),
    stock_quantity: num(formData, 'stock_quantity'),
  })

  if (error) {
    redirect(`/dashboard/products?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/products')
}

export async function updateProduct(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))

  const { error } = await supabase
    .from('finished_products')
    .update({
      name: String(formData.get('name') ?? ''),
      selling_price: num(formData, 'selling_price'),
      stock_quantity: num(formData, 'stock_quantity'),
    })
    .eq('id', id)

  if (error) {
    redirect(`/dashboard/products/${id}/edit?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/dashboard/products')
  revalidatePath(`/dashboard/products/${id}/edit`)
}

export async function deleteProduct(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  await supabase.from('finished_products').delete().eq('id', id)
  revalidatePath('/dashboard/products')
}

export async function addBomItem(formData: FormData) {
  const supabase = await createClient()
  const productId = String(formData.get('finished_product_id'))
  const rawMaterialId = String(formData.get('raw_material_id'))
  const quantity = Number(formData.get('quantity_required') ?? 0)

  const { error } = await supabase.from('bill_of_materials').insert({
    finished_product_id: productId,
    raw_material_id: rawMaterialId,
    quantity_required: quantity,
  })

  if (error) {
    redirect(`/dashboard/products/${productId}/edit?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath(`/dashboard/products/${productId}/edit`)
}

export async function removeBomItem(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  const productId = String(formData.get('finished_product_id'))
  await supabase.from('bill_of_materials').delete().eq('id', id)
  revalidatePath(`/dashboard/products/${productId}/edit`)
}
