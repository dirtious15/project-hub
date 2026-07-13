import { SmartLink } from "./SmartLink";

export interface AppHeaderProps {
  readonly onNavigate?: (href: string) => void;
}

export function AppHeader({ onNavigate }: AppHeaderProps) {
  return (
    <header className="app-header">
      <div className="app-header__inner">
        <SmartLink className="brand" href="/" onNavigate={onNavigate} aria-label="Project Hub home">
          <svg className="brand__mark" viewBox="0 0 32 32" aria-hidden="true">
            <path d="m11 8-7 8 7 8M21 8l7 8-7 8M18 5l-4 22" />
          </svg>
          <span>Project Hub</span>
        </SmartLink>
      </div>
    </header>
  );
}
