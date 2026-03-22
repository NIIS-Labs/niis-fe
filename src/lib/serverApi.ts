export async function serverFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;
  
  const url = `${BASE_URL}${endpoint}`;
  
  console.log(`📡 [Server Fetch] Calling: ${url}`);

  const res = await fetch(url, {
    ...options,
    next: { revalidate: 60, ...options.next },
  });

  if (!res.ok) {
    console.error(`❌ Fetch failed: ${res.status} for ${url}`);
    throw new Error(`Fetch failed: ${res.status}`);
  }

  return res.json() as Promise<T>;
}