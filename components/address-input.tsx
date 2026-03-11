'use client'

import { useState } from 'react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { ShineBorder } from '@/components/ui/shine-border'

interface AddressInputProps {
  onSubmit: (address: string) => void
  loading: boolean
}

export function AddressInput({ onSubmit, loading }: AddressInputProps) {
  const [value, setValue] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const trimmed = value.trim()
    if (!trimmed) {
      setError('Address is required')
      return
    }
    if (!/^0x[0-9a-fA-F]{64}$/.test(trimmed)) {
      setError('Invalid Sui address (must be 0x followed by 64 hex chars)')
      return
    }
    setError('')
    onSubmit(trimmed)
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 w-full max-w-2xl">
      <div className="relative flex rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800">
        <ShineBorder
          shineColor={['#10b98155', '#06b6d455', '#6366f155']}
          duration={8}
          borderWidth={1.5}
        />
        <Input
          value={value}
          onChange={(e) => {
            setValue(e.target.value)
            if (error) setError('')
          }}
          placeholder="0x200e6f6dd7e974904cab77e52761f8f0e4e27aabe29f44c7b0e272e8e5ecf543"
          className="flex-1 border-0 bg-transparent text-zinc-100 placeholder:text-zinc-600 font-mono text-sm rounded-none focus-visible:ring-0 focus-visible:ring-offset-0"
          disabled={loading}
        />
        <div className="w-px bg-zinc-800 self-stretch shrink-0" />
        <Button
          type="submit"
          disabled={loading}
          className="rounded-none bg-transparent hover:bg-zinc-800 text-emerald-400 hover:text-emerald-300 shrink-0 px-5 transition-colors"
        >
          {loading ? 'Loading...' : 'Fetch Portfolio'}
        </Button>
      </div>
      {error && <p className="text-red-400 text-sm">{error}</p>}
    </form>
  )
}
