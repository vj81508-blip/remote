import { createContext, useContext, useState } from "react"

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [role, setRole] = useState(null)   // ✅ add role state

  const login = (userRole) => {
    setIsLoggedIn(true)
    setRole(userRole)   // ✅ set role when logging in
  }

  const logout = () => {
    setIsLoggedIn(false)
    setRole(null)       // ✅ clear role when logging out
  }

  return (
    <AuthContext.Provider value={{ isLoggedIn, role, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
