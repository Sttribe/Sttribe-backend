import { QueryClient, QueryFunction } from "@tanstack/react-query";
import { auth } from "./firebase";


async function throwIfResNotOk(res: Response) {
  if (!res.ok) {
    const text = (await res.text()) || res.statusText;
    throw new Error(`${res.status}: ${text}`);
  }
}

export async function apiRequest(
  method: string,
  url: string,
  data?: unknown | undefined,
): Promise<Response> {
  const headers: Record<string, string> = {};
  
  if (data) {
    headers["Content-Type"] = "application/json";
  }

  // Add Firebase auth token to headers if user is authenticated
  if (auth && auth.currentUser) {
    try {
      const token = await auth.currentUser.getIdToken();
      headers["Authorization"] = `Bearer ${token}`;
      
      // Include user info for simplified server-side auth
      const userInfo = {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email,
        name: auth.currentUser.displayName,
        picture: auth.currentUser.photoURL
      };
      headers["x-user-info"] = encodeURIComponent(JSON.stringify(userInfo));
    } catch (error) {
      console.error("Failed to get auth token:", error);
    }
  } else {
    // Handle demo mode
    const isDemoUser = localStorage.getItem('demo_user');
    if (isDemoUser) {
      headers["Authorization"] = `Bearer demo_token`;
      headers["x-user-info"] = encodeURIComponent(JSON.stringify({
        uid: 'demo_user_123',
        email: 'demo@example.com',
        name: 'Demo User',
        picture: null
      }));
    }
  }

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
    credentials: "include",
  });

  await throwIfResNotOk(res);
  return res;
}

type UnauthorizedBehavior = "returnNull" | "throw";
export const getQueryFn: <T>(options: {
  on401: UnauthorizedBehavior;
}) => QueryFunction<T> =
  ({ on401: unauthorizedBehavior }) =>
  async ({ queryKey }) => {
    const headers: Record<string, string> = {};
    
    // Add Firebase auth token to headers if user is authenticated
    if (auth && auth.currentUser) {
      try {
        const token = await auth.currentUser.getIdToken(true); // Force refresh token
        headers["Authorization"] = `Bearer ${token}`;
        
        // Include user info for simplified server-side auth
        const userInfo = {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          name: auth.currentUser.displayName,
          picture: auth.currentUser.photoURL
        };
        headers["x-user-info"] = encodeURIComponent(JSON.stringify(userInfo));
      } catch (error) {
        console.error("Failed to get auth token for query:", error);
      }
    } else {
      // Handle demo mode
      const isDemoUser = localStorage.getItem('demo_user');
      if (isDemoUser) {
        headers["Authorization"] = `Bearer demo_token`;
        headers["x-user-info"] = encodeURIComponent(JSON.stringify({
          uid: 'demo_user_123',
          email: 'demo@example.com',
          name: 'Demo User',
          picture: null
        }));
      }
    }

    const res = await fetch(queryKey[0] as string, {
      headers,
      credentials: "include",
    });

    if (unauthorizedBehavior === "returnNull" && res.status === 401) {
      return null;
    }

    await throwIfResNotOk(res);
    return await res.json();
  };

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: getQueryFn({ on401: "throw" }),
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
