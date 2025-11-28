import { Button } from "@/components/ui/button";
// import { supabase } from "@/lib/supabase";
import { useAuthStore } from "@/store/AuthStore";
import { useNavigate } from "react-router-dom";

export default function DashboardLayout({ children }) {
  const signOut = useAuthStore((s) => s.signOut);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut();
    navigate("/login", { replace: true });
  };

  return (
    <div className=" flex flex-col min-h-screen">
      <header className=" flex items-center justify-between px-6 h-20">
        <Button variant="outline" onClick={handleLogout}>
          Logout
        </Button>
      </header>

      <main className="flex-1 p-6">{children}</main>
    </div>
  );
}
