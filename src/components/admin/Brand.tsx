import React from 'react'

import { Mark } from '../Mark'

/** ადმინის შესვლის გვერდის ლოგო */
export function Logo() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
      <Mark size={44} color="#E31E24" />
      <div style={{ lineHeight: 1.1 }}>
        <div style={{ fontSize: 30, fontWeight: 700 }}>სიგნალი</div>
        <div style={{ fontSize: 12, letterSpacing: '0.3em', opacity: 0.7 }}>რედაქცია</div>
      </div>
    </div>
  )
}

/** ადმინის მენიუს პატარა ნიშანი */
export function Icon() {
  return <Mark size={22} color="#E31E24" />
}
