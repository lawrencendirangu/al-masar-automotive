import { useCallback, useEffect, useMemo, useState } from 'react'
import AuthContext from './AuthContext.js'
import {
  readDemoSession,
  signInDemo,
  signOutDemo,
} from '../lib/auth/demoAuth.js'

function DemoAuthProvider({ children }) {
  const [state, setState] = useState({
    session: null,
    loading: true,
    error: null,
  })

  useEffect(() => {
    try {
      setState({ session: readDemoSession(), loading: false, error: null })
    } catch (error) {
      setState({ session: null, loading: false, error: error.message })
    }
  }, [])

  const signIn = useCallback((email, password) => {
    try {
      const session = signInDemo(email, password)
      setState({ session, loading: false, error: null })
      return { ok: true, error: null }
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }))
      return { ok: false, error: error.message }
    }
  }, [])

  const signOut = useCallback(() => {
    try {
      signOutDemo()
      setState({ session: null, loading: false, error: null })
      return true
    } catch (error) {
      setState((current) => ({ ...current, error: error.message }))
      return false
    }
  }, [])

  const value = useMemo(
    () => ({
      session: state.session,
      loading: state.loading,
      error: state.error,
      mode: 'demo',
      signIn,
      signOut,
    }),
    [signIn, signOut, state.error, state.loading, state.session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export default DemoAuthProvider
