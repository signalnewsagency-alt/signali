import type { Access, FieldAccess } from 'payload'

/** pending: თავად დარეგისტრირდა, ადმინს ჯერ არ დაუდასტურებია */
export type Role = 'admin' | 'editor' | 'journalist' | 'pending'

type WithRole = { role?: Role | null } | null | undefined

export const roleOf = (user: unknown): Role | undefined =>
  (user as WithRole)?.role ?? undefined

export const isAdmin: Access = ({ req }) => roleOf(req.user) === 'admin'

/** ადმინი ან რედაქტორი */
export const isEditor: Access = ({ req }) => {
  const role = roleOf(req.user)
  return role === 'admin' || role === 'editor'
}

/** რედაქციის წევრი: ადმინი, რედაქტორი ან ჟურნალისტი (დაუდასტურებელი ანგარიში არა) */
export const isStaffUser = (user: unknown): boolean => {
  const role = roleOf(user)
  return role === 'admin' || role === 'editor' || role === 'journalist'
}

export const isLoggedIn: Access = ({ req }) => isStaffUser(req.user)

export const anyone: Access = () => true

export const isAdminField: FieldAccess = ({ req }) => roleOf(req.user) === 'admin'
