-- ============================================================================
-- Ledgerly — 04: Profit-calculation views
--
-- security_invoker = true is required (Postgres 15+): without it these views
-- would run with the *creator's* privileges (which bypass RLS), silently
-- exposing every tenant's data to any authenticated caller.
-- ============================================================================

create view public.v_finished_product_unit_cost
with (security_invoker = true) as
select
  fp.id as finished_product_id,
  fp.user_id,
  coalesce(sum(bom.quantity_required * rm.unit_cost), 0)::numeric(12,2) as unit_cost
from public.finished_products fp
left join public.bill_of_materials bom on bom.finished_product_id = fp.id
left join public.raw_materials rm on rm.id = bom.raw_material_id
group by fp.id, fp.user_id;

create view public.v_order_item_profit
with (security_invoker = true) as
select
  oi.id as order_item_id,
  o.user_id,
  oi.order_id,
  oi.finished_product_id,
  oi.quantity_sold,
  oi.unit_price,
  oi.subtotal as revenue,
  (oi.quantity_sold * coalesce(fc.unit_cost, 0))::numeric(12,2) as cost_of_goods,
  (oi.subtotal - (oi.quantity_sold * coalesce(fc.unit_cost, 0)))::numeric(12,2) as gross_profit
from public.order_items oi
join public.orders o on o.id = oi.order_id
left join public.v_finished_product_unit_cost fc on fc.finished_product_id = oi.finished_product_id;

create view public.v_user_profit_summary
with (security_invoker = true) as
select
  o.user_id,
  count(distinct o.id) filter (where o.order_status = 'completed') as completed_orders,
  coalesce(sum(oip.revenue) filter (where o.order_status = 'completed'), 0)::numeric(12,2) as total_revenue,
  coalesce(sum(oip.cost_of_goods) filter (where o.order_status = 'completed'), 0)::numeric(12,2) as total_cost_of_goods,
  coalesce(sum(oip.gross_profit) filter (where o.order_status = 'completed'), 0)::numeric(12,2) as total_gross_profit
from public.orders o
left join public.v_order_item_profit oip on oip.order_id = o.id
group by o.user_id;

grant select on public.v_finished_product_unit_cost to authenticated;
grant select on public.v_order_item_profit to authenticated;
grant select on public.v_user_profit_summary to authenticated;
