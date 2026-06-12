import { useCallback, useEffect, useState } from 'react';
import { pagesData } from '../pages-data';

export function useFlipbook(bookStageRef) {
  const [currentPage, setCurrentPage] = useState(0);
  const [darkMode, setDarkMode] = useState(false);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [recipient, setRecipient] = useState("A+");
  const [donor, setDonor] = useState("O−");
  const [typingSample, setTypingSample] = useState("A+");

  useEffect(() => {
    const savedTheme = localStorage.getItem("bloodFlipbookTheme");
    const sysDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    if (savedTheme === "dark" || (!savedTheme && sysDark)) {
      setDarkMode(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleTheme = useCallback(() => {
    const newVal = !darkMode;
    setDarkMode(newVal);
    if (newVal) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("bloodFlipbookTheme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("bloodFlipbookTheme", "light");
    }
  }, [darkMode]);

  const goToPage = useCallback((idx) => {
    const target = Math.max(0, Math.min(pagesData.length - 1, idx));
    setCurrentPage(target);
    if (bookStageRef.current) {
      bookStageRef.current.focus({ preventScroll: true });
    }
    return target;
  }, [bookStageRef]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (["INPUT", "SELECT", "TEXTAREA", "BUTTON"].includes(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight") goToPage(currentPage + 1);
      if (e.key === "ArrowLeft") goToPage(currentPage - 1);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [currentPage, goToPage]);

  return {
    currentPage,
    darkMode,
    quizAnswers,
    setQuizAnswers,
    recipient,
    setRecipient,
    donor,
    setDonor,
    typingSample,
    setTypingSample,
    toggleTheme,
    goToPage
  };
}
