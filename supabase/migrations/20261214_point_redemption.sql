-- TaskLy point redemption: atomic balance deduction and pending request creation.
create or replace function public.create_point_redemption(p_telegram_id bigint, p_amount numeric)
returns table(request_id bigint, available_balance numeric, pending_balance numeric)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_wallet public.wallets%rowtype;
  v_request_id bigint;
begin
  if p_amount is null or p_amount <= 0 or p_amount > 1000000 then
    raise exception 'Invalid point amount';
  end if;

  update public.wallets
     set available_balance = available_balance - p_amount,
         pending_balance = pending_balance + p_amount,
         updated_at = now()
   where telegram_id = p_telegram_id
     and available_balance >= p_amount
   returning * into v_wallet;

  if not found then
    raise exception 'Insufficient points';
  end if;

  insert into public.withdrawals (telegram_id, amount, payment_method, payment_account, status)
  values (p_telegram_id, p_amount, 'points_redemption', null, 'pending')
  returning id into v_request_id;

  return query select v_request_id, v_wallet.available_balance, v_wallet.pending_balance;
end;
$$;

revoke all on function public.create_point_redemption(bigint, numeric) from public, anon, authenticated;
grant execute on function public.create_point_redemption(bigint, numeric) to service_role;
