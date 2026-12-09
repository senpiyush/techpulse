
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

// Local development and production API URL
const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000/api"
).replace(/\/+$/, "");

const getResponseData = async (response) => {
  const text = await response.text();

  let data = {};

  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error("Invalid response received from server.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || `Request failed with status ${response.status}`
    );
  }

  return data;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(() =>
    localStorage.getItem("techpulse-token")
  );

  const [loading, setLoading] = useState(true);

  // Verify logged-in user
  useEffect(() => {
    let isMounted = true;

    const verifyUser = async () => {
      if (!token) {
        if (isMounted) {
          setUser(null);
          setLoading(false);
        }
        return;
      }

      try {
        const response = await fetch(`${API_URL}/auth/me`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await getResponseData(response);

        if (isMounted) {
          setUser(data.user || null);
        }
      } catch (error) {
        console.error("User verification failed:", error.message);

        localStorage.removeItem("techpulse-token");

        if (isMounted) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    verifyUser();

    return () => {
      isMounted = false;
    };
  }, [token]);

  // Login
  const login = async (email, password) => {
    const response = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ email, password }),
    });

    const data = await getResponseData(response);

    if (!data.token) {
      throw new Error("Login successful but token was not received.");
    }

    localStorage.setItem("techpulse-token", data.token);

    setToken(data.token);
    setUser(data.user || null);

    return data;
  };

  // Register
  const register = async (name, email, password) => {
    const response = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, email, password }),
    });

    const data = await getResponseData(response);

    if (!data.token) {
      throw new Error("Registration successful but token was not received.");
    }

    localStorage.setItem("techpulse-token", data.token);

    setToken(data.token);
    setUser(data.user || null);

    return data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("techpulse-token");

    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        register,
        logout,
        isAuthenticated: Boolean(token && user),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
