-- Update streaks when daily_logs change (consecutive days from latest log)
CREATE OR REPLACE FUNCTION public.update_user_streak(p_user_id UUID)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  log_dates DATE[];
  d DATE;
  prev DATE;
  cur_streak INT := 0;
  max_streak INT := 0;
  run_streak INT := 0;
  i INT;
BEGIN
  SELECT ARRAY_AGG(DISTINCT date ORDER BY date DESC)
  INTO log_dates
  FROM daily_logs
  WHERE user_id = p_user_id;

  IF log_dates IS NULL OR array_length(log_dates, 1) IS NULL THEN
    UPDATE streaks SET current_streak_days = 0, last_log_date = NULL, updated_at = now() WHERE user_id = p_user_id;
    RETURN;
  END IF;

  -- Current streak: consecutive days ending at max(date)
  prev := log_dates[1];
  cur_streak := 1;
  i := 2;
  WHILE i <= array_length(log_dates, 1) LOOP
    d := log_dates[i];
    IF prev - d = 1 THEN
      cur_streak := cur_streak + 1;
      prev := d;
    ELSE
      EXIT;
    END IF;
    i := i + 1;
  END LOOP;

  -- Longest streak (scan all)
  prev := log_dates[1];
  run_streak := 1;
  max_streak := 1;
  i := 2;
  WHILE i <= array_length(log_dates, 1) LOOP
    d := log_dates[i];
    IF prev - d = 1 THEN
      run_streak := run_streak + 1;
      prev := d;
    ELSE
      IF run_streak > max_streak THEN max_streak := run_streak; END IF;
      run_streak := 1;
      prev := d;
    END IF;
    i := i + 1;
  END LOOP;
  IF run_streak > max_streak THEN max_streak := run_streak; END IF;

  UPDATE streaks
  SET current_streak_days = cur_streak,
      longest_streak_days = GREATEST(COALESCE(longest_streak_days, 0), max_streak),
      last_log_date = log_dates[1],
      updated_at = now()
  WHERE user_id = p_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.trigger_update_streak()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  PERFORM update_user_streak(NEW.user_id);
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS daily_logs_update_streak ON public.daily_logs;
CREATE TRIGGER daily_logs_update_streak
  AFTER INSERT OR UPDATE OF calories, protein, carbs, fat, fiber
  ON public.daily_logs
  FOR EACH ROW
  EXECUTE PROCEDURE public.trigger_update_streak();
