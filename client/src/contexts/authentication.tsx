import { createContext, useContext, useState, useEffect, type ReactNode } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export type User = {
  id: number;
  username: string;
  displayName: string;
  photoUrl: string | null;
};

type AuthState = {
  getUserLoading: boolean | null;
  user: User | null;
};

type LoginData = { email: string; password: string };

type RegisterData = {
  username: string;
  displayName: string;
  email: string;
  password: string;
};

type AuthContextValue = {
  state: AuthState;
  login: (data: LoginData) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => void;
  isAuthenticated: boolean;
  fetchUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    getUserLoading: null,
    user: null,
  });

  const navigate = useNavigate();
  const API_BASE_URL = import.meta.env.VITE_API_URL;

  // ดึงข้อมูล user จาก backend ด้วย token ใน localStorage
  const fetchUser = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      setState((prevState) => ({
        ...prevState,
        user: null,
        getUserLoading: false,
      }));
      return;
    }

    try {
      setState((prevState) => ({ ...prevState, getUserLoading: true }));
      // jwtInterceptor แนบ Authorization header ให้อัตโนมัติ
      const response = await axios.get<User>(`${API_BASE_URL}/api/auth/me`);
      setState((prevState) => ({
        ...prevState,
        user: response.data,
        getUserLoading: false,
      }));
    } catch {
      // ถ้าเป็น 401 jwtInterceptor จะลบ token แล้วพาไปหน้า login ให้เอง
      setState((prevState) => ({
        ...prevState,
        user: null,
        getUserLoading: false,
      }));
    }
  };

  useEffect(() => {
    fetchUser();
  }, []);

  const login = async (data: LoginData) => {
    const result = await axios.post<{ token: string; user: User }>(
      `${API_BASE_URL}/api/auth/login`,
      data,
    );
    const token = result.data.token;
    localStorage.setItem("token", token);
    await fetchUser();
    navigate("/");
  };

  const register = async (data: RegisterData) => {
    const result = await axios.post<{ token: string; user: User }>(
      `${API_BASE_URL}/api/auth/register`,
      data,
    );
    localStorage.setItem("token", result.data.token);
    await fetchUser();
    navigate("/");
  };

  const logout = () => {
    localStorage.removeItem("token");
    setState((prevState) => ({
      ...prevState,
      user: null,
    }));
  };

  const isAuthenticated = Boolean(state.user);

  return (
    <AuthContext.Provider
      value={{ state, login, logout, register, isAuthenticated, fetchUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export { AuthProvider, useAuth };