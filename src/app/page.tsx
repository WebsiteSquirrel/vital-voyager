'use client'

import { useEffect } from 'react'
import { createClient } from '../lib/supabase/client'

export default function Home() {

  useEffect(() => {

    const checkSession = async () => {
      const supabase = createClient()
      const { data, error } = await supabase.auth.getSession()

      console.log('SESSION:', data)
      console.log('ERROR:', error)

    }

    checkSession()

  }, [])

  return (
    <main>
      <h1>Vital Voyager Auth Test</h1>
    </main>
  )
}