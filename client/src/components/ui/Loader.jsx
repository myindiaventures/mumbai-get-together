import { Loader2 } from 'lucide-react'
import React from 'react'

const Loader = () => {
  return (
    <div
    className='flex min-h-screen w-full items-center justify-center bg-surface-950 text-success-green-400'>
        <Loader2 aria-label='Loading' className='size-10 animate-spin sm:size-16 2xl:size-20' />
    </div>
  )
}

export default Loader
