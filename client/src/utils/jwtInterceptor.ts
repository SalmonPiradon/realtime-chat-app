import axios from "axios";

function jwtInterceptor() {
  axios.interceptors.request.use((req) => {
    const token = window.localStorage.getItem("token");

    if (token) {
      req.headers.Authorization = `Bearer ${token}`;
    }

    return req;
  });

  axios.interceptors.response.use(
    (response) => {
      return response;
    },
    (error) => {
      const url = error.config?.url ?? "";
      const isAuthForm =
        url.includes("/api/auth/login") || url.includes("/api/auth/register");

      // login/register ที่พลาด (เช่น รหัสผิด) ได้ 401 ก็จริง แต่ให้อยู่หน้าฟอร์มต่อ ไม่ต้องเด้งออก
      if (error.response?.status === 401 && !isAuthForm) {
        window.localStorage.removeItem("token");
        window.location.replace("/login");
      }

      return Promise.reject(error);
    },
  );
}

export default jwtInterceptor;