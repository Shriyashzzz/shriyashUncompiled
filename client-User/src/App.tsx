import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { isAuth, isNotAuth } from "./store/authSlice";
import { Layout } from "./components/Layout";

function App() {
  const dispatch = useDispatch();
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/auth/me", {
          credentials: "include",
          method: "GET",
        });
        if (response.ok) {
          const data = await response.json();
          dispatch(isAuth(data.user));
        } else {
          dispatch(isNotAuth());
        }
      } catch {
        dispatch(isNotAuth());
      }
    };
    checkAuth();
  }, [dispatch]);

  return <Layout />;
}

export default App;
