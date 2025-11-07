import IconSVG from "@/assets/icon.svg?react";

export const Header = () => (
  <div className="flex items-center gap-lg border-border border-b bg-surface p-2xl">
    <div className="text-[32px] leading-none">
      <IconSVG className="h-12 w-12" />
    </div>
    <div>
      <h1 className="mb-0.5 font-semibold text-text-primary text-xl leading-tight">
        Linear Shortcut Nudger
      </h1>
      <p className="text-base text-text-secondary leading-snug">
        Learn shortcuts naturally
      </p>
    </div>
  </div>
);
