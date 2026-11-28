#!/usr/bin/env bash
set -e

echo "Installing ShafiShifa Frontend & Backend dependencies..."
npm install
npm install @supabase/supabase-js

echo "Dependencies installed successfully!"
