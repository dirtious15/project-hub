import type { AnchorHTMLAttributes, MouseEvent } from "react";

interface SmartLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
  readonly onNavigate?: (href: string) => void;
}

export function SmartLink({ href, onNavigate, onClick, children, ...props }: SmartLinkProps) {
  const isExternal = /^https?:\/\//i.test(href);

  function handleClick(event: MouseEvent<HTMLAnchorElement>): void {
    onClick?.(event);
    if (event.defaultPrevented || isExternal || onNavigate === undefined) return;
    event.preventDefault();
    onNavigate(href);
  }

  return (
    <a
      href={href}
      {...(isExternal ? { target: "_blank", rel: "noreferrer noopener" } : {})}
      {...props}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
