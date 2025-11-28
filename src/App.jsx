import { RouterProvider } from "react-router-dom";
import { router } from "./router.jsx";
import { useEffect } from "react";
import { useAuthStore } from "./store/AuthStore.js";

function App() {
  const initAuth = useAuthStore((state) => state.init);

  useEffect(() => {
    initAuth();
  }, [initAuth]);

  return (
    <>
      <RouterProvider router={router}></RouterProvider>
    </>
  );
}

export default App;
