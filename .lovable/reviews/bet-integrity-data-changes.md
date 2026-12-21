# Proposed database changes (not applied)

Two small changes that finish the money fixes. Nothing here deletes or rewrites data.

## 1. Students can't mark their own bets

**Today:** a student is allowed to edit their own bet record, including its result and payout. Nothing in the app does this, but a determined student could mark a losing bet as won.

**Change:** only the settlement job, the class instructor and you (platform admin) can change a bet's result, payout, stake or odds. Students can still place bets and write journal entries.

## 2. Leaderboard filters staff at the source

**Today:** the app hides the class instructor and teaching assistants from the student leaderboard after the list arrives. A platform admin or another instructor who joins a class as a student would still appear.

**Change:** the leaderboard query itself leaves out the class owner, teaching assistants, anyone with an instructor account and platform admins, and reports profit and ROI on settled bets only.

## Technical detail

```sql
-- 1. Guard result fields on bets
CREATE OR REPLACE FUNCTION public.guard_bet_settlement()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN RETURN NEW; END IF;            -- settlement job / service role
  IF public.is_platform_admin() OR public.is_class_owner(NEW.class_id) THEN RETURN NEW; END IF;
  IF NEW.status IS DISTINCT FROM OLD.status
     OR NEW.payout IS DISTINCT FROM OLD.payout
     OR NEW.stake IS DISTINCT FROM OLD.stake
     OR NEW.odds_decimal IS DISTINCT FROM OLD.odds_decimal
     OR NEW.potential_payout IS DISTINCT FROM OLD.potential_payout THEN
    RAISE EXCEPTION 'Only the instructor or the settlement job can change a bet result';
  END IF;
  RETURN NEW;
END $$;

CREATE TRIGGER bets_guard_settlement BEFORE UPDATE ON public.bets
FOR EACH ROW EXECUTE FUNCTION public.guard_bet_settlement();

-- 2. class_leaderboard: same columns, with staff excluded and
--    net_pnl / roi_pct computed on settled bets only
--    (members CTE adds: cm.member_role = 'student' AND cm.user_id <> c.owner_id
--     AND NOT has_role(cm.user_id,'instructor') AND NOT EXISTS platform_admins row;
--     net_pnl = returned − settled_stake; roi_pct = net_pnl / settled_stake × 100)
```
