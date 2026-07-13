import { useEffect, useState } from "react";

const navigationEvent = "projecthub:navigate";

function currentLocation(): string {
  return `${window.location.pathname}${window.location.search}${window.location.hash}`;
}

export function navigate(href: string): void {
  window.history.pushState(null, "", href);
  window.dispatchEvent(new Event(navigationEvent));
}

export function useLocation(): string {
  const [location, setLocation] = useState(currentLocation);

  useEffect(() => {
    const updateLocation = () => setLocation(currentLocation());

    window.addEventListener("popstate", updateLocation);
    window.addEventListener(navigationEvent, updateLocation);

    return () => {
      window.removeEventListener("popstate", updateLocation);
      window.removeEventListener(navigationEvent, updateLocation);
    };
  }, []);

  return location;
}
