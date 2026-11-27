import type React from "react";
import { Link, NavLink } from "react-router-dom";
import { Car } from "lucide-react";
import { cn } from "@/utils/cn";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  portalLabel: string;
  children: React.ReactNode;
}

const PORTAL_LINKS = [
  { to: "/customer/login", label: "Passenger" },
  { to: "/rider/login", label: "Driver" },
  { to: "/manager/login", label: "Manager" },
];

export function AuthLayout({
  title,
  subtitle,
  imageSrc,
  imageAlt,
  portalLabel,
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-12">
      <div className="flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:col-span-6 lg:px-16">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link to="/" className="flex items-center gap-2.5 text-neutral-950">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white shadow-sm">
              <Car className="h-5 w-5" />
            </span>
            <span className="text-xl font-bold tracking-tight">Rydr</span>
          </Link>

          <div className="flex items-center gap-1 rounded-full bg-neutral-100 p-1">
            {PORTAL_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "rounded-full px-3 py-1 text-xs font-medium transition-all",
                    isActive
                      ? "bg-neutral-950 text-white shadow-xs"
                      : "text-neutral-600 hover:text-neutral-950"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          <span className="inline-block rounded-full border border-neutral-200 bg-neutral-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-neutral-600">
            {portalLabel}
          </span>
          <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-neutral-950 sm:text-4xl">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-neutral-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>

        <p className="text-xs text-neutral-400">
          &copy; {new Date().getFullYear()} Rydr Mobility. All rights reserved.
        </p>
      </div>

      <div className="relative hidden bg-neutral-950 lg:col-span-6 lg:block">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-neutral-300">
            {portalLabel}
          </p>
          <h2 className="mt-2 text-3xl font-bold leading-tight">
            Move seamlessly across your city with real-time precision.
          </h2>
        </div>
      </div>
    </div>
  );
}
