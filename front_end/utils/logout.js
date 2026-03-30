import { useState, useEffect } from "react";
import axios from "axios";

const useLogout = () => {
  const [auth, setAuth] = useState(false);

  useEffect(() => {
    const storedAccount = localStorage.getItem("auth");
    if (storedAccount) {
      setAuth(storedAccount);
    }
  }, []);

  axios.defaults.withCredentials = true;
  const logout = async () => {
    try {
      // Clear the auth state and remove it from localStorage
      setAuth(false);
      localStorage.removeItem("auth");

      // Make a GET request to logout endpoint and redirect to login page
      await axios.get("http://localhost:4000/api/logout");
      //await router.push('/authentication/login');
    } catch (error) {
      console.error(error);
    }
  };

  return { auth, logout };
};

export default useLogout;
