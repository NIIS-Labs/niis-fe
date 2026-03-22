import { useState } from "react"
import axiosInstance from "@/lib/clientApi"

type HttpMethod = "POST" | "PUT" | "DELETE" | "PATCH"

export function useActionData() {
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const execute = async (method: HttpMethod, url: string, payload?: any) => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await axiosInstance({
        method: method,
        url: url,
        data: payload,
      })
      return response.data 
    } catch (err: any) {
      const errorMessage = err.response?.data?.error || err.message || "Lỗi thao tác"
      setError(errorMessage)
      throw new Error(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  return { execute, isLoading, error }
}