import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react'
import { apiRequest } from '../api/client'
import { METHODS } from '../api/config'
import { getItem, setItem, removeItem, KEYS } from '../utils/storage'
import { User } from '../utils/constants'

interface AuthContextType {
  user: User | null
  isLogged: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<string>
  register: (name: string, email: string, password: string, phone: string) => Promise<string>
  logout: () => Promise<void>
  loadUser: () => Promise<void>
  updateUser: (u: Partial<User>) => Promise<void>
}

const AuthContext = createContext<AuthContextType>({} as AuthContextType)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadUser = useCallback(async () => {
    const u = await getItem<User>(KEYS.USER)
    setUser(u)
    setIsLoading(false)
  }, [])

  const login = useCallback(async (email: string, password: string): Promise<string> => {
    const res = await apiRequest(METHODS.LOGIN, { email, password, auth_id: '', type: 'normal' })
    if (res.success && res.data.length > 0) {
      const u = res.data[0] as User
      setUser(u)
      await setItem(KEYS.USER, u)
      return ''
    }
    return res.message || 'Login failed'
  }, [])

  const register = useCallback(async (name: string, email: string, password: string, phone: string): Promise<string> => {
    const res = await apiRequest(METHODS.REGISTER, { name, email, password, phone, auth_id: '', type: 'normal' })
    if (res.success && res.data.length > 0) {
      const u = res.data[0] as User
      setUser(u)
      await setItem(KEYS.USER, u)
      return ''
    }
    return res.message || 'Registration failed'
  }, [])

  const logout = useCallback(async () => {
    setUser(null)
    await removeItem(KEYS.USER)
  }, [])

  const updateUser = useCallback(async (u: Partial<User>) => {
    const next = { ...user, ...u } as User
    setUser(next)
    await setItem(KEYS.USER, next)
  }, [user])

  return (
    <AuthContext.Provider value={{ user, isLogged: !!user, isLoading, login, register, logout, loadUser, updateUser }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}