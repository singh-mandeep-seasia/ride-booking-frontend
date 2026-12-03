import { Link } from "react-router-dom";
import customerLoginImg from "@/assets/images/customer-login.jpg";
import { LoginForm } from "@/components/forms/LoginForm";
import { AuthLayout } from "@/layouts/AuthLayout";

export function CustomerLoginPage() {
  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to book rides, track your driver, and manage trips."
      imageSrc={customerLoginImg}
      imageAlt="Sleek sedan arriving at modern curb"
      portalLabel="Customer Portal"
    >
      <LoginForm
        role="customer"
        submitLabel="Sign in"
        demoLabel="Continue as Demo Passenger"
        forgotPasswordPath="/customer/forgot-password"
        footer={
          <>
            <div className="pt-2 text-center text-sm text-zinc-400">
              New to Rydr?{" "}
              <Link to="/customer/signup" className="font-semibold text-white hover:underline">
                Create an account
              </Link>
            </div>
            <div className="border-t border-white/10 pt-4 text-center text-sm text-zinc-300">
              Are you a driver?{" "}
              <Link
                to="/rider/login"
                className="ml-1.5 inline-flex items-center rounded-full border border-yellow-400/35 bg-yellow-400/10 px-3 py-1 text-xs font-semibold text-[#FACC15] transition-colors hover:bg-yellow-400/20"
              >
                Driver sign in
              </Link>
            </div>
          </>
        }
      />
    </AuthLayout>
  );
}
