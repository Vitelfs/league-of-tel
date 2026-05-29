import Header from "@/components/layout/header";
import AuthWallpaper from "./components/auth-wallpaper";
import LoginForm from "./components/login-form";
import Welcome from "./components/welcome";
import { useResolvedTheme } from "./hooks/use-resolved-theme";

export default function AuthPage() {
  const resolvedTheme = useResolvedTheme();

  return (
    <div className="relative h-screen w-full overflow-hidden">
      <Header overlay />
      <div className="flex h-full w-full">
        <div
          key={resolvedTheme}
          className="auth-theme-fade relative flex h-full w-1/3 flex-col items-center justify-center transition-colors duration-500"
        >
          <Welcome />
          <LoginForm />
        </div>
        <div className="h-full w-2/3">
          <AuthWallpaper />
        </div>
      </div>
    </div>
  );
}
