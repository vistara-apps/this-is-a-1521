import React from 'react'

const variants = {
  default: 'bg-surface border border-gray-200',
  elevated: 'bg-surface shadow-card'
}

export default function Card({ 
  children, 
  variant = 'default', 
  className = '',
  ...props 
}) {
  return (
    <div
      className={`
        rounded-lg p-6
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}