import { useEffect } from "react";

export const CustomCursor = (): null => {
  useEffect(() => {
    const mediaQuery = window.matchMedia("(pointer: fine)");

    const applyEnabledState = (): void => {
      if (mediaQuery.matches) {
        document.documentElement.classList.add("custom-cursor-file");
      } else {
        document.documentElement.classList.remove("custom-cursor-file");
        document.documentElement.classList.remove("cursor-pressed");
      }
    };

    const handleMouseDown = (): void => {
      if (!mediaQuery.matches) {
        return;
      }
      document.documentElement.classList.add("cursor-pressed");
    };

    const handleMouseUp = (): void => {
      document.documentElement.classList.remove("cursor-pressed");
    };

    const handleBlur = (): void => {
      document.documentElement.classList.remove("cursor-pressed");
    };

    applyEnabledState();
    mediaQuery.addEventListener("change", applyEnabledState);
    window.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mouseup", handleMouseUp);
    window.addEventListener("blur", handleBlur);

    return () => {
      mediaQuery.removeEventListener("change", applyEnabledState);
      window.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mouseup", handleMouseUp);
      window.removeEventListener("blur", handleBlur);
      document.documentElement.classList.remove("custom-cursor-file");
      document.documentElement.classList.remove("cursor-pressed");
    };
  }, []);

  return null;
};

