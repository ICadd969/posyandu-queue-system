-- ==================================================================
-- POSYANDU QUEUE MANAGEMENT SYSTEM - DATABASE SCHEMA & MIGRATION
-- ==================================================================

-- 1. Create Tables

-- PROFILES (Users with role: client or operational)
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role TEXT NOT NULL CHECK (role IN ('client', 'operational')) DEFAULT 'client',
  full_name TEXT NOT NULL,
  phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- CHILDREN (Registered children belonging to parent profiles)
CREATE TABLE IF NOT EXISTS public.children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  parent_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  gender TEXT NOT NULL CHECK (gender IN ('Laki-laki', 'Perempuan')),
  birth_date DATE NOT NULL,
  kk_number VARCHAR(16) NOT NULL,
  rt VARCHAR(5) NOT NULL,
  rw VARCHAR(5) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- SCHEDULES (Monthly Posyandu activity schedules)
CREATE TABLE IF NOT EXISTS public.schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  activity_date DATE NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  quota INTEGER NOT NULL CHECK (quota > 0),
  status TEXT NOT NULL CHECK (status IN ('Open', 'Closed')) DEFAULT 'Open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- REGISTRATIONS (Queue registrations for children per schedule)
CREATE TABLE IF NOT EXISTS public.registrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  schedule_id UUID NOT NULL REFERENCES public.schedules(id) ON DELETE CASCADE,
  queue_number VARCHAR(10) NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('Waiting', 'Completed', 'Cancelled')) DEFAULT 'Waiting',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_child_schedule UNIQUE (child_id, schedule_id)
);

-- 2. Indexes for Performance
CREATE INDEX IF NOT EXISTS idx_children_parent_id ON public.children(parent_id);
CREATE INDEX IF NOT EXISTS idx_children_kk_number ON public.children(kk_number);
CREATE INDEX IF NOT EXISTS idx_schedules_activity_date ON public.schedules(activity_date);
CREATE INDEX IF NOT EXISTS idx_registrations_schedule_id ON public.registrations(schedule_id);
CREATE INDEX IF NOT EXISTS idx_registrations_child_id ON public.registrations(child_id);
CREATE INDEX IF NOT EXISTS idx_registrations_status ON public.registrations(status);

-- 3. Automatic Queue Generator Function (Race-condition safe)
CREATE OR REPLACE FUNCTION public.generate_next_queue_number(p_schedule_id UUID)
RETURNS TEXT AS $$
DECLARE
  v_quota INT;
  v_activity_date DATE;
  v_status TEXT;
  v_current_count INT;
  v_next_num INT;
  v_formatted_queue TEXT;
BEGIN
  -- Lock the schedule row to prevent concurrent race conditions
  SELECT quota, activity_date, status INTO v_quota, v_activity_date, v_status
  FROM public.schedules
  WHERE id = p_schedule_id
  FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Schedule not found.';
  END IF;

  IF v_status != 'Open' THEN
    RAISE EXCEPTION 'Registration is closed for this schedule.';
  END IF;

  -- Business Rule: Registration strictly allowed ONLY BEFORE Posyandu day
  IF v_activity_date <= CURRENT_DATE THEN
    RAISE EXCEPTION 'Registration is only allowed BEFORE Posyandu day.';
  END IF;

  -- Count non-cancelled registrations
  SELECT COUNT(*) INTO v_current_count
  FROM public.registrations
  WHERE schedule_id = p_schedule_id AND status != 'Cancelled';

  IF v_current_count >= v_quota THEN
    -- Auto close schedule when quota reached
    UPDATE public.schedules SET status = 'Closed' WHERE id = p_schedule_id;
    RAISE EXCEPTION 'Registration quota is full for this schedule.';
  END IF;

  -- Calculate next sequential queue number starting from A001
  SELECT COALESCE(MAX(CAST(SUBSTRING(queue_number FROM 2) AS INTEGER)), 0) + 1
  INTO v_next_num
  FROM public.registrations
  WHERE schedule_id = p_schedule_id;

  v_formatted_queue := 'A' || LPAD(v_next_num::TEXT, 3, '0');
  RETURN v_formatted_queue;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 4. Trigger to Handle New User Signup Auto Profile Creation
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, role, full_name, phone)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'role', 'client'),
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.email),
    COALESCE(NEW.raw_user_meta_data->>'phone', '')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 5. Row Level Security (RLS) Policies

-- Enable RLS on all tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.schedules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.registrations ENABLE ROW LEVEL SECURITY;

-- Helper function to check if current user is Operational staff
CREATE OR REPLACE FUNCTION public.is_operational()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'operational'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- PROFILES POLICIES
CREATE POLICY "Users can view own profile or operational staff view all"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id OR public.is_operational());

CREATE POLICY "Users can update own profile or operational staff update all"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id OR public.is_operational());

-- CHILDREN POLICIES
CREATE POLICY "Parents view own children or operational staff view all"
  ON public.children FOR SELECT
  USING (parent_id = auth.uid() OR public.is_operational());

CREATE POLICY "Parents insert own children or operational staff insert"
  ON public.children FOR INSERT
  WITH CHECK (parent_id = auth.uid() OR public.is_operational());

CREATE POLICY "Parents update own children or operational staff update"
  ON public.children FOR UPDATE
  USING (parent_id = auth.uid() OR public.is_operational());

CREATE POLICY "Parents delete own children or operational staff delete"
  ON public.children FOR DELETE
  USING (parent_id = auth.uid() OR public.is_operational());

-- SCHEDULES POLICIES
CREATE POLICY "Anyone authenticated can view schedules"
  ON public.schedules FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Operational staff can manage schedules"
  ON public.schedules FOR ALL
  USING (public.is_operational());

-- REGISTRATIONS POLICIES
CREATE POLICY "Parents view registrations for their children or operational staff view all"
  ON public.registrations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE children.id = registrations.child_id
      AND children.parent_id = auth.uid()
    ) OR public.is_operational()
  );

CREATE POLICY "Parents can insert registration for their own child"
  ON public.registrations FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE children.id = registrations.child_id
      AND children.parent_id = auth.uid()
    ) OR public.is_operational()
  );

CREATE POLICY "Parents or operational staff can update registration status"
  ON public.registrations FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.children
      WHERE children.id = registrations.child_id
      AND children.parent_id = auth.uid()
    ) OR public.is_operational()
  );

-- Enable Supabase Realtime for registrations and schedules
ALTER PUBLICATION supabase_realtime ADD TABLE public.registrations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.schedules;
