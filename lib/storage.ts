// Local storage utilities for client-side state
export const storage = {
  setAuthToken: (token: string) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("heartis_auth_token", token)
    }
  },
  getAuthToken: () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("heartis_auth_token")
    }
    return null
  },
  clearAuthToken: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("heartis_auth_token")
    }
  },
  setUser: (user: any) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("heartis_user", JSON.stringify(user))
    }
  },
  getUser: () => {
    if (typeof window !== "undefined") {
      const user = localStorage.getItem("heartis_user")
      return user ? JSON.parse(user) : null
    }
    return null
  },
  clearUser: () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("heartis_user")
    }
  },
}
