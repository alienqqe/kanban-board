'use client'
import BoardPage from '@/app/components/BoardPage'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import React from 'react'

const Page = () => {
  const params = useParams<{ id: string }>()

  return (
    <>
      <nav aria-label='Board navigation' className='px-4 pt-4'>
        <Link
          href='/'
          className='inline-flex items-center gap-2 rounded border border-neutral-700 bg-neutral-900 px-3 py-2 text-sm font-medium text-neutral-300 transition hover:border-blue-500 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500'
        >
          <span aria-hidden='true'>←</span>
          Home
        </Link>
      </nav>
      <BoardPage params={params} />
    </>
  )
}

export default Page
