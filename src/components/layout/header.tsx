import { cn } from "@/lib/utils";
import WindowsActions from "./windows-actions";

type HeaderProps = {
  /** Sobrepõe o conteúdo (ex.: tela de auth com vídeo em tela cheia). */
  overlay?: boolean;
};

export default function Header({ overlay = false }: HeaderProps) {
  return (
    <header
      className={cn(
        "flex h-10 w-full shrink-0 items-start",
        overlay ? "absolute inset-x-0 top-0 z-50" : "relative",
      )}
    >
      <div className="h-10 min-h-10 flex-1 [-webkit-app-region:drag]" />
      <div className="shrink-0 px-2">
        <WindowsActions />
      </div>
    </header>
  );
}
