// Lista de emails con acceso al panel admin (separados por coma en ADMIN_EMAILS).
export function isAdmin(user) {
  if (!user?.email) return false;
  const allowed = (process.env.ADMIN_EMAILS || "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return allowed.includes(user.email.toLowerCase());
}
