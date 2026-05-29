import { MaximizeIcon, MinimizeIcon, MinusIcon, XIcon } from "lucide-react";
import { Button } from "../ui/button";
import { useWindowMaximized } from "@/hooks/use-window-maximized";

export default function WindowsActions() {
  const isMaximized = useWindowMaximized();
  return (
    <div className="flex ml-auto [-webkit-app-region:no-drag]">
      <Button
        variant={"ghost"}
        size={"icon-sm"}
        className="[-webkit-app-region:no-drag] cursor-pointer text-white"
        onClick={() => window.windowAPI?.minimize()}
      >
        <MinusIcon className="size-4" />
      </Button>
      <Button
        variant={"ghost"}
        size={"icon-sm"}
        className="[-webkit-app-region:no-drag] text-white"
        onClick={() => window.windowAPI?.maximize()}
      >
        {!isMaximized ? (
          <MaximizeIcon className="size-4" />
        ) : (
          <MinimizeIcon className="size-4" />
        )}
      </Button>
      <Button
        variant={"ghost"}
        size={"icon-sm"}
        className="[-webkit-app-region:no-drag]"
        onClick={() => window.windowAPI?.close()}
      >
        <XIcon className="size-4 text-destructive" />
      </Button>
    </div>
  );
}
