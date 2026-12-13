import { useState, useEffect } from "react";
import { ThemeContext } from "./ThemeContext";

export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved === "dark" || saved === "light") return saved;
    return "light";
  });

  const [autoAddEvents, setAutoAddEvents] = useState(() => {
    return localStorage.getItem("pref_autoAddEvents") === "true";
  });

  const [publicPhone, setPublicPhone] = useState(() => {
    return localStorage.getItem("pref_publicPhone") === "true";
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("pref_autoAddEvents", String(autoAddEvents));
  }, [autoAddEvents]);

  useEffect(() => {
    localStorage.setItem("pref_publicPhone", String(publicPhone));
  }, [publicPhone]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === "dark" ? "light" : "dark"));
  };

  return (
    <ThemeContext.Provider
      value={{
        theme,
        setTheme,
        toggleTheme,
        autoAddEvents,
        setAutoAddEvents,
        publicPhone,
        setPublicPhone,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
