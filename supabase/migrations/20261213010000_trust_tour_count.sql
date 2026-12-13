-- Homepage strip under the hero: replace the "SLTDA*" licence placeholder with
-- the number of published tours, which the site now counts automatically
-- ({"auto": "tour_count"}). Only touches the row if that placeholder is still there.

update public.homepage
set trust_items = (
  select jsonb_agg(
           case
             when e.item ->> 'figure' = 'SLTDA*'
               then '{"figure": "", "label": "Ready-made routes to choose from", "auto": "tour_count"}'::jsonb
             else e.item
           end
           order by e.ord)
  from jsonb_array_elements(trust_items) with ordinality as e(item, ord)
)
where id = 1
  and trust_items @> '[{"figure": "SLTDA*"}]'::jsonb;
