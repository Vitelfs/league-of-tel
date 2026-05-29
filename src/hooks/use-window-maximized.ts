import { useEffect, useState } from "react";

export function useWindowMaximized() {
  const [isMaximized, setIsMaximized] = useState(false);

  useEffect(() => {
    const api = window.windowAPI;
    if (!api) return;

    api.isMaximized().then(setIsMaximized);

    return api.onMaximizedChanged(setIsMaximized);
  }, []);

  return isMaximized;
}
