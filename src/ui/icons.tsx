import type { ReactNode } from "react";

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {children}
    </svg>
  );
}

export const SoundOn = () => (
  <Icon><path d="M4 9.5v5h3.5L12 18.500V5.5L7.5 9.500zM15.5 9a4.2 4.2 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11" /></Icon>
);
export const SoundOff = () => (
  <Icon><path d="M4 9.500v5h3.500L12 18.500V5.500L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5" /></Icon>
);
export const PauseIcon = () => <Icon><path d="M8.5 5.500v13M15.5 5.500v13" /></Icon>;

export const TorpedoPip = () => (
  <svg viewBox="0 0 22 10" aria-hidden="true"><path d="M0 1h3v8H0zM4 1.500h12a4 3.5 0 0 1 0 7H4z" fill="currentColor" /></svg>
);
export const HullPip = () => (
  <svg viewBox="0 0 14 14" aria-hidden="true"><path d="M7 0l7 2.500V7c0 3.5-3 6-7 7-4-1-7-3.5-7-7V2.500z" fill="currentColor" /></svg>
);
