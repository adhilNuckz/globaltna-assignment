"use client";

import Link from "next/link";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, loading, logout } = useAuth();

  if (loading) return null;

  return (
    <div className="top-bar">
      <Link href="/" className="top-bar-brand">Service Request Board</Link>
      <div className="top-bar-links">
        {user ? (
          <>
            <span className="top-bar-user">
              {user.name} <span className="top-bar-role">({user.role})</span>
            </span>
            {user.role === "admin" && <Link href="/admin">Admin</Link>}
            <Link href="/new">+ New Request</Link>
            <button className="btn btn-secondary btn-sm" onClick={logout}>Logout</button>
          </>
        ) : (
          <>
            <Link href="/login">Login</Link>
            <Link href="/register">Register</Link>
          </>
        )}
      </div>
    </div>
  );
}
