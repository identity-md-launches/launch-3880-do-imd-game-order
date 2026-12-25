import { useLayoutEffect, useRef, type ReactNode } from "react";

interface Props {
  title: string;
  onEscape?: () => void;
  children: ReactNode;
}

/** A modal on the native dialog element, which keeps focus inside. Focus starts on the heading, so a
 *  finger still on the space bar cannot press a button by accident. */
export function Dialog({ title, onEscape, children }: Props) {
  const box = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  useLayoutEffect(() => {
    const node = box.current!;
    node.showModal();
    heading.current?.focus();
    return () => node.close();
  }, []);
  return (
    <dialog ref={box} className="dialog" aria-labelledby="dialog-title" onCancel={(e) => { e.preventDefault(); onEscape?.(); }}>
      <h2 id="dialog-title" ref={heading} tabIndex={-1}>{title}</h2>
      {children}
    </dialog>
  );
}
