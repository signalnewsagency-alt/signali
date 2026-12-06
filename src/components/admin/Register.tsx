import React from 'react'

import { Logo } from './Brand'
import { RegisterForm } from './RegisterForm'

/** ადმინ პანელის რეგისტრაციის გვერდი: /admin/register */
export function Register() {
  return (
    <div className="signali-auth">
      <div className="signali-auth__card">
        <div className="signali-auth__logo">
          <Logo />
        </div>
        <h1>რეგისტრაცია</h1>
        <p className="signali-auth__hint">
          რეგისტრაციის შემდეგ ადმინისტრატორი დაადასტურებს თქვენს ანგარიშს და მოგანიჭებთ როლს.
        </p>
        <RegisterForm />
      </div>
    </div>
  )
}
