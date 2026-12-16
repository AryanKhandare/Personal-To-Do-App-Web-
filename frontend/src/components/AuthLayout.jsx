import { CheckSquare } from 'lucide-react';

export default function AuthLayout({ title, subtitle, children, footer }) {
  return (
    <div className="auth-shell">
      <div className="auth-card">
        <div className="auth-brand">
          <div className="brand-mark">
            <CheckSquare size={20} />
          </div>
          <div>
            <p className="brand-title">TaskFlow</p>
            <p className="brand-subtitle">GetFly Technologies · Personal Workspace</p>
          </div>
        </div>

        <h1 className="auth-heading">{title}</h1>
        <p className="auth-subheading">{subtitle}</p>

        {children}

        {footer && <div className="auth-footer">{footer}</div>}
      </div>
    </div>
  );
}
