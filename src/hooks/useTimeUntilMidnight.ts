import { useState, useEffect } from "react";

const useTimeUntilMidnight = () => {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const calculateTimeLeft = () => {
      // The daily game changes at midnight in Galicia (Europe/Madrid), not at
      // the player's local midnight
      const parts = new Intl.DateTimeFormat("en-GB", {
        timeZone: "Europe/Madrid",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).formatToParts(new Date());
      const get = (type: string) =>
        Number(parts.find((p) => p.type === type)?.value || 0);
      const elapsed =
        (get("hour") * 3600 + get("minute") * 60 + get("second")) * 1000;
      const diff = 24 * 60 * 60 * 1000 - elapsed;

      const hours = Math.floor(diff / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      return `${hours}h ${minutes}m ${seconds}s`;
    };

    // Initial calculation
    setTimeLeft(calculateTimeLeft());

    // Update every second
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    // Cleanup on unmount
    return () => clearInterval(timer);
  }, []);

  return timeLeft;
};

export default useTimeUntilMidnight;
