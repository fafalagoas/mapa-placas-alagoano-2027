-- Mapa das placas Alagoano 2027 — rodar uma vez no SQL Editor do Supabase.
-- Público (anon) vê o mapa e PEDE lugares; nunca lê contatos nem altera nada.
-- Equipe FAF (usuários em Authentication) reserva, confirma, sobe logos e cuida da lista de marcas.

-- Lugares do clube mandante e a placa central do campeonato: nunca entram na venda.
create or replace function public.lugar_bloqueado(s text) returns boolean language sql immutable as $$
  select s in ('p1','p2','p3','p36','p37','p38','central')
$$;

-- Patrocinadores confirmados (escolhendo ou já com lugar).
create table if not exists public.marcas (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nome       text not null unique check (char_length(nome) between 1 and 60)
);
insert into public.marcas (nome) values ('XBRI'),('Aloo'),('Azo Benefícios'),('Pitú') on conflict (nome) do nothing;

-- Lugares reservados ou confirmados. spot = p4..p35, central, diag-e, diag-d, prisma-1..4, circulo, faixa.
create table if not exists public.placas (
  spot       text primary key check (not public.lugar_bloqueado(spot) and char_length(spot) <= 20),
  marca      text not null check (char_length(marca) between 1 and 60),
  status     text not null check (status in ('reservada','confirmada')),
  logo_path  text check (char_length(logo_path) <= 200),
  contato    text check (char_length(contato) <= 120),
  updated_at timestamptz not null default now()
);

-- Lugares de 2026 repetidos pelas marcas já confirmadas em 2027.
-- As logos (xbri.png, aloo.png, azo.png, pitu.png) ficam no bucket logos.
insert into public.placas (spot, marca, status, logo_path) values
  ('p5','XBRI','confirmada','xbri.png'),('p34','XBRI','confirmada','xbri.png'),
  ('p8','Aloo','confirmada','aloo.png'),('p31','Aloo','confirmada','aloo.png'),('p18','Aloo','confirmada','aloo.png'),('p21','Aloo','confirmada','aloo.png'),
  ('p9','Azo Benefícios','confirmada','azo.png'),('p10','Azo Benefícios','confirmada','azo.png'),('p29','Azo Benefícios','confirmada','azo.png'),('p30','Azo Benefícios','confirmada','azo.png'),('p16','Azo Benefícios','confirmada','azo.png'),('p22','Azo Benefícios','confirmada','azo.png'),
  ('p6','Pitú','confirmada','pitu.png'),('p33','Pitú','confirmada','pitu.png')
on conflict (spot) do nothing;

-- Pedidos dos patrocinadores: um por lugar.
create table if not exists public.pedidos (
  spot       text primary key check (not public.lugar_bloqueado(spot) and char_length(spot) <= 20),
  created_at timestamptz not null default now(),
  marca      text not null check (char_length(marca) between 1 and 60),
  contato    text check (char_length(contato) <= 120)
);

-- Não aceita pedido para lugar já reservado.
create or replace function public.checa_pedido() returns trigger language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from placas where spot = new.spot) then
    raise exception 'OCUPADO: esse lugar já está reservado.';
  end if;
  return new;
end $$;
drop trigger if exists pedido_livre on public.pedidos;
create trigger pedido_livre before insert on public.pedidos for each row execute function public.checa_pedido();

-- O mapa público mostra quais lugares têm pedido, sem o contato de ninguém.
create or replace function public.pedidos_publicos() returns table (spot text, marca text)
language sql stable security definer set search_path = public as $$ select spot, marca from pedidos $$;

alter table public.marcas  enable row level security;
alter table public.placas  enable row level security;
alter table public.pedidos enable row level security;

revoke all on public.marcas, public.placas, public.pedidos from anon;
grant select on public.marcas to anon;
grant select (spot, marca, status, logo_path) on public.placas to anon;
grant insert (spot, marca, contato) on public.pedidos to anon;
grant execute on function public.pedidos_publicos() to anon;

drop policy if exists "publico le marcas" on public.marcas;
create policy "publico le marcas" on public.marcas for select to anon using (true);
drop policy if exists "publico le placas" on public.placas;
create policy "publico le placas" on public.placas for select to anon using (true);
drop policy if exists "publico pede" on public.pedidos;
create policy "publico pede" on public.pedidos for insert to anon with check (true);

drop policy if exists "equipe marcas" on public.marcas;
create policy "equipe marcas" on public.marcas for all to authenticated using (true) with check (true);
drop policy if exists "equipe placas" on public.placas;
create policy "equipe placas" on public.placas for all to authenticated using (true) with check (true);
drop policy if exists "equipe pedidos" on public.pedidos;
create policy "equipe pedidos" on public.pedidos for all to authenticated using (true) with check (true);

-- Logos: leitura pública, envio só da equipe.
insert into storage.buckets (id, name, public) values ('logos','logos',true) on conflict (id) do nothing;
drop policy if exists "equipe envia logos" on storage.objects;
create policy "equipe envia logos" on storage.objects for insert to authenticated with check (bucket_id = 'logos');
drop policy if exists "equipe troca logos" on storage.objects;
create policy "equipe troca logos" on storage.objects for update to authenticated using (bucket_id = 'logos');
drop policy if exists "equipe apaga logos" on storage.objects;
create policy "equipe apaga logos" on storage.objects for delete to authenticated using (bucket_id = 'logos');

-- Tempo real no painel da FAF (o público atualiza a cada 30 s).
do $$ begin
  alter publication supabase_realtime add table public.marcas, public.placas, public.pedidos;
exception when duplicate_object then null; end $$;

-- Painel sem login (pedido da FAF em 22/12/2026): o público (anon) pode editar as 3 tabelas do mapa e as logos.
-- Quem tiver o endereço admin.html consegue mudar tudo. Para voltar a exigir login, apague as políticas "aberto ...".
grant select, insert, update, delete on public.marcas, public.placas, public.pedidos to anon;
drop policy if exists "aberto marcas" on public.marcas;
create policy "aberto marcas" on public.marcas for all to anon using (true) with check (true);
drop policy if exists "aberto placas" on public.placas;
create policy "aberto placas" on public.placas for all to anon using (true) with check (true);
drop policy if exists "aberto pedidos" on public.pedidos;
create policy "aberto pedidos" on public.pedidos for all to anon using (true) with check (true);
drop policy if exists "aberto envia logos" on storage.objects;
create policy "aberto envia logos" on storage.objects for insert to anon with check (bucket_id = 'logos');
drop policy if exists "aberto troca logos" on storage.objects;
create policy "aberto troca logos" on storage.objects for update to anon using (bucket_id = 'logos');
