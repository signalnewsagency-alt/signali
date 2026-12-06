import React from 'react'

/** დაფის თავში: დაუდასტურებელ ანგარიშს ეუბნება, რომ ადმინის დადასტურებას ელოდება */
export function PendingNotice({ user }: { user?: { role?: string | null } | null }) {
  if (user?.role !== 'pending') return null
  return (
    <div className="signali-pending" role="status">
      <strong>თქვენი ანგარიში დადასტურებას ელოდება.</strong> ადმინისტრატორი მოგანიჭებთ როლს (ჟურნალისტი ან რედაქტორი) და
      ამის შემდეგ შეძლებთ სტატიების წერას.
    </div>
  )
}
