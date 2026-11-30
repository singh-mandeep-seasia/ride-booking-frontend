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
            <div className="pt-2 text-center text-sm text-neutral-500">
              New to Rydr?{" "}
              <Link to="/customer/signup" className="font-semibold text-neutral-950 hover:underline">
                Create an account
              </Link>
            </div>
            <div className="border-t border-neutral-100 pt-4 text-center text-xs text-neutral-400">
              Are you a driver?{" "}
              <Link to="/rider/login" className="font-medium text-neutral-700 hover:underline">
                Driver sign in
              </Link>
            </div>
          </>
        }
      />
    </AuthLayout>
  );
}
