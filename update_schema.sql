-- Run this in your Supabase SQL Editor to add the missing columns

ALTER TABLE students 
ADD COLUMN IF NOT EXISTS parent_name TEXT,
ADD COLUMN IF NOT EXISTS course TEXT,
ADD COLUMN IF NOT EXISTS section TEXT,
ADD COLUMN IF NOT EXISTS year_level INTEGER;
