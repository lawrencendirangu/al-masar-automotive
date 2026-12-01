const SESSION_KEY = 'al-masar-automotive:demo-session:v1'

export const DEMO_LOGIN = {
  email: 'admin@almasar.demo',
  password: 'demo123',
}

export function readDemoSession() {
  const sessionValue = window.sessionStorage.getItem(SESSION_KEY)
  if (!sessionValue) return null

  const session = JSON.parse(sessionValue)
  if (session?.mode !== 'demo' || session?.user?.id !== 'demo-admin') {
    window.sessionStorage.removeItem(SESSION_KEY)
    return null
  }
  return session
}

export function signInDemo(email, password) {
  if (email !== DEMO_LOGIN.email || password !== DEMO_LOGIN.password) {
    throw new Error('Email or password is incorrect.')
  }

  const session = {
    mode: 'demo',
    user: {
      id: 'demo-admin',
      email: DEMO_LOGIN.email,
      role: 'demo-admin',
    },
  }
  window.sessionStorage.setItem(SESSION_KEY, JSON.stringify(session))
  return session
}

export function signOutDemo() {
  window.sessionStorage.removeItem(SESSION_KEY)
}
