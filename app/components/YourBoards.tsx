import React from 'react'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { apiFetch } from './AuthForm'
import Link from 'next/link'
import { Board } from '../types/board'

const YourBoards = () => {
  const queryClient = useQueryClient()
  const baseUrl =
    process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:4000'

  const {
    data,
    isLoading,
    isError,
    error,
  } = useQuery<{ boards: Board[] }, Error>({
    queryKey: ['boards'],
    queryFn: async () => {
      const res = await apiFetch(`${baseUrl}/api/board`, {
        method: 'GET',
        credentials: 'include',
      })

      const json = await res.json()

      if (!res.ok) {
        throw new Error(
          json?.error || json?.message || 'Failed to load boards'
        )
      }

      return json
    },
  })

  const boards = data?.boards || []

  const deleteBoard = useMutation({
    mutationFn: async (id: string) => {
      const res = await apiFetch(`${baseUrl}/api/board/${id}`, {
        method: 'DELETE',
      })
      if (!res.ok) {
        const json = await res.json().catch(() => null)
        throw new Error(json?.error || json?.message || 'Failed to delete board')
      }
    },
    onSuccess: async (_, id) => {
      queryClient.setQueryData<{ boards: Board[] }>(['boards'], (previous) =>
        previous
          ? { boards: previous.boards.filter((board) => board.id !== id) }
          : previous
      )
      queryClient.removeQueries({ queryKey: ['tasks', id] })
      await queryClient.invalidateQueries({ queryKey: ['boards'] })
    },
  })

  const onDeleteBoard = (board: Board) => {
    if (
      window.confirm(
        `Delete board "${board.name}" and all its tasks? This cannot be undone.`
      )
    ) {
      deleteBoard.mutate(board.id)
    }
  }

  if (isLoading) {
    return (
      <div className='mt-6 rounded-lg border border-neutral-800 bg-neutral-900/70 px-4 py-3 text-sm text-neutral-300'>
        Loading your boards...
      </div>
    )
  }

  if (isError) {
    return (
      <div className='mt-6 rounded-lg border border-red-800 bg-red-900/30 px-4 py-3 text-sm text-red-200'>
        {error?.message || 'Failed to load boards'}
      </div>
    )
  }

  if (!boards.length) {
    return (
      <div className='mt-6 rounded-lg border border-dashed border-neutral-800 bg-neutral-900/40 px-4 py-6 text-center'>
        <p className='text-lg font-medium text-neutral-200'>No boards yet</p>
        <p className='mt-1 text-sm text-neutral-500'>
          Create your first board to get started.
        </p>
      </div>
    )
  }

  return (
    <div className='mt-6'>
      <div className='flex items-center justify-between'>
        <h2 className='text-xl font-semibold text-neutral-50'>Your boards</h2>
        <span className='text-xs uppercase tracking-wide text-neutral-500'>
          {boards.length} total
        </span>
      </div>

      <div className='mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2'>
        {deleteBoard.error && (
          <p role='alert' className='sm:col-span-2 text-sm text-red-300'>
            {deleteBoard.error.message}
          </p>
        )}
        {boards.map((board) => (
          <div
            key={board.id}
            className='group flex items-start gap-3 rounded-lg border border-neutral-800 bg-neutral-900/70 px-4 py-3 transition duration-150 hover:-translate-y-0.5 hover:border-blue-500'
          >
            <Link href={`/board/${board.id}`} className='min-w-0 flex-1'>
              <div className='flex min-h-7 items-center justify-between gap-3'>
                <span className='truncate text-lg font-medium text-neutral-100'>
                  {board.name}
                </span>
                <span className='shrink-0 text-[11px] uppercase tracking-wide text-blue-300/70 group-hover:text-blue-200'>
                  Open
                </span>
              </div>
              {board.created_at && (
                <p className='mt-1 text-xs text-neutral-500'>
                  Created {new Date(board.created_at).toLocaleDateString()}
                </p>
              )}
            </Link>
            <button
              type='button'
              aria-label={`Delete board ${board.name}`}
              disabled={deleteBoard.isPending}
              onClick={() => onDeleteBoard(board)}
              className='inline-flex h-7 shrink-0 items-center justify-center rounded px-2 text-[11px] uppercase tracking-wide text-neutral-500 transition hover:bg-red-950/40 hover:text-red-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 disabled:cursor-not-allowed disabled:opacity-50'
            >
              {deleteBoard.isPending && deleteBoard.variables === board.id ? 'Deleting...' : 'Delete'}
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}

export default YourBoards
