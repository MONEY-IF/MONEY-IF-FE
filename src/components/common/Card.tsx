import type { ComponentPropsWithRef } from 'react'
import './common.css'

export type CardProps = ComponentPropsWithRef<'div'>

export default function Card({ className, ...props }: CardProps) {
  const classes = ['common-card', className].filter(Boolean).join(' ')

  return <div className={classes} {...props} />
}
