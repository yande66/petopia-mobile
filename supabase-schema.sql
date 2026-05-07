-- PETOPIA Database Schema for Supabase
-- Run this in Supabase SQL Editor after creating your project

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ── Profiles (extends auth.users) ───────────────────────────
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  nickname TEXT NOT NULL,
  avatar_seed INTEGER DEFAULT 0,
  avatar_config JSONB DEFAULT '{}',
  level INTEGER DEFAULT 1,
  coins INTEGER DEFAULT 500,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
  ON public.profiles FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ── Pets ────────────────────────────────────────────────────
CREATE TABLE public.pets (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  owner_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  species TEXT NOT NULL,
  breed TEXT DEFAULT '',
  personality JSONB DEFAULT '{}',
  avatar_config JSONB DEFAULT '{}',
  is_real_certified BOOLEAN DEFAULT FALSE,
  cert_doc_url TEXT,
  photos TEXT[] DEFAULT '{}',
  hunger REAL DEFAULT 80,
  mood REAL DEFAULT 90,
  energy REAL DEFAULT 85,
  state TEXT DEFAULT 'idle',
  position_x REAL DEFAULT 4,
  position_y REAL DEFAULT 5,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  CONSTRAINT max_pets_per_user CHECK (
    (SELECT COUNT(*) FROM public.pets WHERE owner_id = auth.uid()) <= 3
  )
);

ALTER TABLE public.pets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own pets"
  ON public.pets FOR SELECT
  USING (owner_id = auth.uid());

CREATE POLICY "Users can manage own pets"
  ON public.pets FOR ALL
  USING (owner_id = auth.uid());

-- ── Room Items ──────────────────────────────────────────────
CREATE TABLE public.room_items (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  item_type TEXT NOT NULL,
  item_id TEXT NOT NULL,
  position_x REAL DEFAULT 0,
  position_y REAL DEFAULT 0,
  item_config JSONB DEFAULT '{}',
  purchased_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.room_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own room items"
  ON public.room_items FOR ALL
  USING (user_id = auth.uid());

-- ── Friendships ─────────────────────────────────────────────
CREATE TABLE public.friendships (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_a_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  user_b_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_a_id, user_b_id)
);

ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own friendships"
  ON public.friendships FOR SELECT
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

CREATE POLICY "Users can manage own friendships"
  ON public.friendships FOR ALL
  USING (auth.uid() = user_a_id OR auth.uid() = user_b_id);

-- ── Chat Messages ───────────────────────────────────────────
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  sender_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  receiver_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  content TEXT NOT NULL,
  type TEXT DEFAULT 'text' CHECK (type IN ('text', 'image', 'sticker')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  read_at TIMESTAMPTZ
);

ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read own messages"
  ON public.messages FOR SELECT
  USING (auth.uid() = sender_id OR auth.uid() = receiver_id);

CREATE POLICY "Users can insert messages"
  ON public.messages FOR INSERT
  WITH CHECK (auth.uid() = sender_id);

-- Enable realtime for messages
ALTER PUBLICATION supabase_realtime ADD TABLE public.messages;

-- ── Park Interactions ───────────────────────────────────────
CREATE TABLE public.park_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  target_pet_id UUID REFERENCES public.pets(id) ON DELETE CASCADE NOT NULL,
  interaction_type TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  park_session_id UUID
);

ALTER TABLE public.park_interactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can read park interactions"
  ON public.park_interactions FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can insert park interactions"
  ON public.park_interactions FOR INSERT
  WITH CHECK (
    EXISTS (SELECT 1 FROM public.pets WHERE id = pet_id AND owner_id = auth.uid())
  );

-- ── Boarding Certifications ────────────────────────────────
CREATE TABLE public.boarding_certs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  cert_type TEXT NOT NULL CHECK (cert_type IN ('id_card', 'pet_license', 'vet_record')),
  cert_status TEXT DEFAULT 'pending' CHECK (cert_status IN ('pending', 'verified', 'rejected')),
  cert_data JSONB DEFAULT '{}',
  verified_at TIMESTAMPTZ
);

ALTER TABLE public.boarding_certs ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can manage own certs"
  ON public.boarding_certs FOR ALL
  USING (user_id = auth.uid());

-- ── Boarding Listings ──────────────────────────────────────
CREATE TABLE public.boarding_listings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('offer', 'request')),
  pet_info JSONB DEFAULT '{}',
  location TEXT NOT NULL,
  date_range JSONB DEFAULT '{}',
  requirements JSONB DEFAULT '{}',
  price_range JSONB,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.boarding_listings ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read active listings"
  ON public.boarding_listings FOR SELECT
  USING (status = 'active');

CREATE POLICY "Users can manage own listings"
  ON public.boarding_listings FOR ALL
  USING (user_id = auth.uid());

-- ── Boarding Reviews ────────────────────────────────────────
CREATE TABLE public.boarding_reviews (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  listing_id UUID REFERENCES public.boarding_listings(id) ON DELETE CASCADE NOT NULL,
  reviewer_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  reviewee_id UUID REFERENCES public.profiles(user_id) ON DELETE CASCADE NOT NULL,
  rating SMALLINT NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE public.boarding_reviews ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read reviews"
  ON public.boarding_reviews FOR SELECT
  USING (TRUE);

CREATE POLICY "Users can create reviews"
  ON public.boarding_reviews FOR INSERT
  WITH CHECK (auth.uid() = reviewer_id);

-- ── Indexes ─────────────────────────────────────────────────
CREATE INDEX idx_pets_owner ON public.pets(owner_id);
CREATE INDEX idx_messages_sender ON public.messages(sender_id);
CREATE INDEX idx_messages_receiver ON public.messages(receiver_id);
CREATE INDEX idx_messages_created ON public.messages(created_at DESC);
CREATE INDEX idx_friendships_users ON public.friendships(user_a_id, user_b_id);
CREATE INDEX idx_boarding_listings_status ON public.boarding_listings(status);
CREATE INDEX idx_boarding_listings_location ON public.boarding_listings(location);
CREATE INDEX idx_boarding_reviews_reviewee ON public.boarding_reviews(reviewee_id);

-- ── Functions ───────────────────────────────────────────────
-- Calculate average rating for a user
CREATE OR REPLACE FUNCTION public.get_user_rating(user_uuid UUID)
RETURNS REAL AS $$
  SELECT COALESCE(AVG(rating)::REAL, 0)
  FROM public.boarding_reviews
  WHERE reviewee_id = user_uuid;
$$ LANGUAGE sql STABLE;

-- Auto-create profile on signup (trigger)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, nickname)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'nickname', '新用户'));
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
