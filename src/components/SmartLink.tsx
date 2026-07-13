import type { AnchorHTMLAttributes, MouseEvent } from "react";

interface SmartLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  readonly href: string;
  readonly onNavigate?: (href: string) => void;
}

export function SmartLink({
  href,
  onNavigate,
  onClick,
  children,
  target,
  rel,
  download,
  ...props
}: SmartLinkProps) {
  const isExternal = href.startsWith("//") || /^https?:\/\//i.test(href);

  function handleClick(event: MouseEvent<HTMLAnchorElement>): void {
    onClick?.(event);
    const targetsCurrentContext =
      target === undefined || target === "" || target.toLowerCase() === "_self";
    const isUnmodifiedPrimaryClick =
      event.button === 0 &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey;

    if (
      event.defaultPrevented ||
      isExternal ||
      onNavigate === undefined ||
      !isUnmodifiedPrimaryClick ||
      !targetsCurrentContext ||
      download !== undefined
    ) return;
    event.preventDefault();
    onNavigate(href);
  }

  return (
    <a
      href={href}
      {...props}
      download={download}
      target={isExternal ? "_blank" : target}
      rel={isExternal ? "noreferrer noopener" : rel}
      onClick={handleClick}
    >
      {children}
    </a>
  );
}
