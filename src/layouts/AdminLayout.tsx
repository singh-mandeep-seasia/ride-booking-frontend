import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
  BarChart3,
  CalendarClock,
  Car,
  CreditCard,
  HelpCircle,
  LayoutDashboard,
  LogOut,
  Settings,
  ShieldCheck,
  Star,
  Tag,
  Users,
} from "lucide-react";
import { SignOutModal } from "@/components/common/SignOutModal";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { cn } from "@/utils/cn";

const ADMIN_NAV = [
  { to: "/admin/dashboard", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/bookings", label: "Bookings", icon: CalendarClock },
  { to: "/admin/customers", label: "Customers", icon: Users },
  { to: "/admin/drivers", label: "Drivers", icon: ShieldCheck },
  { to: "/admin/vehicles", label: "Vehicles", icon: Car },
  { to: "/admin/payments", label: "Payments", icon: CreditCard },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/coupons", label: "Coupons", icon: Tag },
  { to: "/admin/reviews", label: "Reviews", icon: Star },
  { to: "/admin/support", label: "Support", icon: HelpCircle },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function AdminLayout() {
  const { user } = useAuth();
  const [signOutOpen, setSignOutOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-neutral-50">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-neutral-200 bg-white lg:flex">
        <div className="flex h-16 items-center gap-2.5 border-b border-neutral-200 px-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-neutral-950 text-white">
            <Car className="h-4 w-4" />
          </span>
          <div>
            <span className="text-base font-bold tracking-tight text-neutral-950">Rydr</span>
            <span className="ml-1.5 text-xs font-medium text-neutral-400">Admin</span>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  cn(
                    "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-neutral-950 text-white"
                      : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                  )
                }
              >
                <Icon className="h-4 w-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-neutral-200 p-4">
          <div className="mb-3 px-2">
            <p className="truncate text-sm font-semibold text-neutral-950">
              {user?.full_name || "Operations Admin"}
            </p>
            <p className="truncate text-xs text-neutral-500">{user?.email}</p>
          </div>
          <Button
            variant="outline"
            className="w-full justify-start"
            onClick={() => setSignOutOpen(true)}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col overflow-x-hidden">
        <header className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 sm:px-6 lg:hidden">
          <Link to="/admin/dashboard" className="flex items-center gap-2 font-bold text-neutral-950">
            <Car className="h-5 w-5" />
            Rydr Admin
          </Link>
          <Button variant="outline" size="sm" onClick={() => setSignOutOpen(true)}>
            Sign out
          </Button>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <SignOutModal
        open={signOutOpen}
        onOpenChange={setSignOutOpen}
        redirectTo="/admin/login"
      />
    </div>
  );
}
