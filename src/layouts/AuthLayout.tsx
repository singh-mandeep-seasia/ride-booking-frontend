import type React from "react";
import { Link } from "react-router-dom";
import { Car } from "lucide-react";

interface AuthLayoutProps {
  title: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
  portalLabel: string;
  children: React.ReactNode;
}

export function AuthLayout({
  title,
  subtitle,
  imageSrc,
  imageAlt,
  portalLabel,
  children,
}: AuthLayoutProps) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="flex flex-col justify-between bg-white px-6 py-8 sm:px-12 lg:px-16">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 text-neutral-950">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-neutral-950 text-white">
              <Car className="h-5 w-5" />
            </span>
            <span className="text-lg font-bold tracking-tight">VeloRide</span>
          </Link>
          <span className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-700">
            {portalLabel}
          </span>
        </div>

        <div className="mx-auto my-10 w-full max-w-md">
          <h1 className="text-2xl font-bold tracking-tight text-neutral-950 sm:text-3xl">
            {title}
          </h1>
          <p className="mt-2 text-sm text-neutral-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>

        <p className="text-xs text-neutral-400">
          &copy; {new Date().getFullYear()} VeloRide Mobility. All rights reserved.
        </p>
      </div>

      <div className="relative hidden bg-neutral-950 lg:block">
        <img
          src={imageSrc}
          alt={imageAlt}
          className="h-full w-full object-cover opacity-90"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
        <div className="absolute bottom-12 left-12 right-12 text-white">
          <p className="text-sm font-medium uppercase tracking-widest text-neutral-300">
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
