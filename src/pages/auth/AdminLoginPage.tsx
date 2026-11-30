import { Shield } from "lucide-react";
import promoBusinessImg from "@/assets/images/promo-business.jpg";
import { LoginForm } from "@/components/forms/LoginForm";
import { AuthLayout } from "@/layouts/AuthLayout";

export function AdminLoginPage() {
  return (
    <AuthLayout
      title="Operations Console"
      subtitle="Authorized administrators only. Sign in with your admin credentials."
      imageSrc={promoBusinessImg}
      imageAlt="Executive city skyline from vehicle interior"
      portalLabel="Admin Access"
    >
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs text-neutral-600">
        <Shield className="h-4 w-4 shrink-0 text-neutral-900" />
        <span>Public signup is disabled for operations &amp; admin accounts.</span>
      </div>

      <LoginForm
        role="admin"
        emailLabel="Work email"
        emailPlaceholder="ops@rydr.com"
        submitLabel="Access Admin Dashboard"
        submittingLabel="Verifying..."
        demoLabel="Continue as Demo Admin"
      />
    </AuthLayout>
  );
}
