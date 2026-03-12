import { useState, useEffect } from "react"
import axiosInstance from "@/lib/axios"

export function useFetchData<T>(url: string) {
  const [data, setData] = useState<T | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  // Hàm lõi để gọi API
  const fetchData = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await axiosInstance.get(url)
      setData(response.data)
    } catch (err: any) {
      setError(err.response?.data?.error || err.message || "Đã xảy ra lỗi")
    } finally {
      setIsLoading(false)
    }
  }

  // Tự động chạy khi mở trang
  useEffect(() => {
    if (!url) return
    fetchData()
  }, [url])

  // Trả về thêm hàm 'refetch' để bạn có thể gọi lại bằng tay nếu muốn
  return { data, isLoading, error, refetch: fetchData }
}