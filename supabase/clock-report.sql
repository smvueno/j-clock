-- J-CLOCK in plain numbers, last 14 days. Paste into Supabase, SQL Editor, and Run. Only reads.
select day,
  sum(n) filter (where event = 'open' and kind = 'new')                      as new_people,
  sum(n) filter (where event = 'open' and kind = 'back')                     as came_back,
  sum(n) filter (where event = 'open')                                       as opens,
  sum(n) filter (where event = 'open' and detail = 'friend')                 as from_friend_link,
  sum(n) filter (where event = 'open' and app = 1)                           as opened_from_home_screen,
  sum(n) filter (where event = 'install')                                    as installs_android_and_computer,
  round(sum(secs_sum) filter (where detail = 'clock') / 3600.0, 1)           as hours_clock,
  round(sum(secs_sum) filter (where detail = 'count') / 3600.0, 1)           as hours_countdown,
  sum(n) filter (where event = 'test' and detail = 'start')                  as fireworks_tests,
  sum(n) filter (where event = 'midnight')                                   as watched_midnight,
  sum(n) filter (where event = 'share')                                      as shares,
  sum(n) filter (where event = 'qr')                                         as qr_opened,
  sum(n) filter (where event = 'kofi')                                       as kofi_taps
from jstats.jclock_use where day > current_date - 14 group by day order by day desc;
