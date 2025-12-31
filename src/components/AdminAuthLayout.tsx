
import React from 'react';
import './admin-auth.css';

type Props = {
  title?: string;
  children: React.ReactNode;
  backHref?: string;
  forgotHref?: string;
};

export default function AdminAuthLayout({ title, children }: Props) {
  return (
    <div className="admin-auth__root">
      <header className="admin-auth__header">
        <div className="admin-auth__logoBox">
          <div className="admin-auth__logo">
            <span className="m">m</span>
            <span className="o1">o</span>
            <span className="r">r</span>
            <span className="a">a</span>
            <span className="g">g</span>
            <span className="o2">o</span>
          </div>
        </div>
        <div className="admin-auth__bar" />
      </header>
      <main className="admin-auth__content">
        <div className="admin-auth__card">
          {title ? <h2 className="admin-auth__title">{title}</h2> : null}
          {children}
        </div>
      </main>
    </div>
  );
}
