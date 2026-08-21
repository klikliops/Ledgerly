'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { OrderStatus, PaymentMode, PaymentStatus } from '@/types/database.types'

type ItemInput = { finished_product_id: string; quantity_sold: number; unit_price: number }

export async function createOrder(formData: FormData) {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const customerName = String(formData.get('customer_name') ?? '')
  const orderStatus = String(formData.get('order_status') ?? 'pending') as OrderStatus
  const paymentMode = String(formData.get('payment_mode') ?? 'cash') as PaymentMode
  const paymentStatus = String(formData.get('payment_status') ?? 'unpaid') as PaymentStatus
  const itemsRaw = String(formData.get('items') ?? '[]')

  let items: ItemInput[] = []
  try {
    items = JSON.parse(itemsRaw)
  } catch {
    items = []
  }
  items = items.filter((item) => item.finished_product_id && item.quantity_sold > 0)

  if (items.length === 0) {
    redirect('/dashboard/orders/new?error=Add at least one line item')
  }

  const totalAmount = items.reduce((sum, item) => sum + item.quantity_sold * item.unit_price, 0)

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      customer_name: customerName,
      order_status: orderStatus,
      payment_mode: paymentMode,
      payment_status: paymentStatus,
      total_amount: totalAmount,
    })
    .select('id')
    .single()

  if (orderError || !order) {
    redirect(
      `/dashboard/orders/new?error=${encodeURIComponent(orderError?.message ?? 'Could not create order')}`
    )
  }

  const { error: itemsError } = await supabase.from('order_items').insert(
    items.map((item) => ({
      order_id: order.id,
      finished_product_id: item.finished_product_id,
      quantity_sold: item.quantity_sold,
      unit_price: item.unit_price,
    }))
  )

  if (itemsError) {
    // Roll back the order so we don't leave a total with no line items behind.
    await supabase.from('orders').delete().eq('id', order.id)
    redirect(`/dashboard/orders/new?error=${encodeURIComponent(itemsError.message)}`)
  }

  revalidatePath('/dashboard/orders')
  redirect(`/dashboard/orders/${order.id}`)
}

export async function updateOrderStatus(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  const orderStatus = formData.get('order_status') as OrderStatus | null
  const paymentStatus = formData.get('payment_status') as PaymentStatus | null

  const update: { order_status?: OrderStatus; payment_status?: PaymentStatus } = {}
  if (orderStatus) update.order_status = orderStatus
  if (paymentStatus) update.payment_status = paymentStatus

  await supabase.from('orders').update(update).eq('id', id)
  revalidatePath(`/dashboard/orders/${id}`)
  revalidatePath('/dashboard/orders')
}

export async function deleteOrder(formData: FormData) {
  const supabase = await createClient()
  const id = String(formData.get('id'))
  await supabase.from('orders').delete().eq('id', id)
  revalidatePath('/dashboard/orders')
  redirect('/dashboard/orders')
}
