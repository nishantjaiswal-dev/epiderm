"""
Epiderma — Supabase Client
Provides admin (service role) and anon clients.
"""

from supabase import create_client, Client
from config.settings import settings


def get_supabase_admin() -> Client:
    """Service-role client — bypasses RLS. Use only server-side."""
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)


def get_supabase_anon() -> Client:
    """Anon client — respects RLS. Use for auth operations."""
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
