export function authEnabled() {
  return Boolean(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY && process.env.CLERK_SECRET_KEY);
}

export function searchEnabled() {
  return Boolean(
    authEnabled() &&
    process.env.SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY &&
    process.env.TAVILY_API_KEY &&
    process.env.GEMINI_API_KEY
  );
}
