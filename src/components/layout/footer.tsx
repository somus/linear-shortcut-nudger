import { useEffect, useState } from "react";
import { browser } from "wxt/browser";

export const Footer = () => {
  const [isOnLinear, setIsOnLinear] = useState<boolean>(false);

  const checkCurrentTab = async () => {
    try {
      const tabs = await browser.tabs.query({
        active: true,
        currentWindow: true,
      });
      const currentTab = tabs[0];
      if (currentTab?.url) {
        setIsOnLinear(currentTab.url.includes("linear.app"));
      }
    } catch {
      setIsOnLinear(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  useEffect(() => {
    checkCurrentTab();
  }, []);

  if (isOnLinear) {
    return null;
  }

  return (
    <div className="shrink-0 border-border border-t p-lg text-center">
      <button
        className="h-7 cursor-pointer rounded bg-accent px-4.5 font-medium text-sm text-white shadow-md transition-colors hover:bg-accent-hover"
        onClick={() => browser.tabs.create({ url: "https://linear.app" })}
        type="button"
      >
        Open Linear →
      </button>
    </div>
  );
};
