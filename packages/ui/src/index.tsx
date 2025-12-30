"use client";

import * as React from "react";

export interface ButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
}

export function Button({ children, onClick }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: "10px 20px",
        borderRadius: "5px",
        backgroundColor: "#0070f3",
        color: "white",
        border: "none",
        cursor: "pointer",
      }}
    >
      {children}
    </button>
  );
}

export function Card({ title, children, href }: { title: string; children: React.ReactNode; href: string }) {
  return (
    <a
      href={href}
      style={{
        display: "block",
        padding: "1.5rem",
        textAlign: "left",
        color: "inherit",
        textDecoration: "none",
        border: "1px solid #eaeaea",
        borderRadius: "10px",
        transition: "color 0.15s ease, border-color 0.15s ease",
        maxWidth: "300px",
      }}
    >
      <h2>{title} &rarr;</h2>
      <p>{children}</p>
    </a>
  );
}
