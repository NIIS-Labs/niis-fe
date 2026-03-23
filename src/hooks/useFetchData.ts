import { useState, useEffect, useCallback } from "react";
import clientApi from "@/lib/clientApi";

export function useFetchData<T>(url: string) {
  const [data, setData] = useState<T | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = useCallback(async () => {
    if (!url) {
        setIsLoading(false);
        return; 
    }
    setIsLoading(true);
    setError(null);
    try {
      const result = await clientApi.get<any, T>(url);
      setData(result);
    } catch (err: any) {
      const msg = err.response?.data?.error || err.message || "Đã xảy ra lỗi";
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, [url]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, isLoading, error, refetch: fetchData };
}