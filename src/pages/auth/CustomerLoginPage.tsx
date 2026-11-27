import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import customerLoginImg from "@/assets/images/customer-login.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/layouts/AuthLayout";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";

export function CustomerLoginPage() {
  const { login, loginDemo, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: LoginFormValues) => {
    await login({ ...values, role: "customer" }, "customer");
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to book rides, track your driver, and manage trips."
      imageSrc={customerLoginImg}
      imageAlt="Sleek sedan arriving at modern curb"
      portalLabel="Customer Portal"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/customer/forgot-password"
              className="text-xs font-medium text-neutral-600 hover:text-neutral-950"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="Enter your password"
              className="pr-10"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
              aria-label="Toggle password visibility"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && (
            <p className="text-xs text-red-600">{errors.password.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Signing in...
            </>
          ) : (
            "Sign in"
          )}
        </Button>

        <div className="relative py-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-neutral-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-2 text-neutral-400">Or preview without backend</span>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="lg"
          className="w-full border-neutral-300 bg-neutral-50 hover:bg-neutral-100"
          onClick={() => loginDemo("customer")}
        >
          <Sparkles className="h-4 w-4 text-neutral-900" />
          Continue as Demo Passenger
        </Button>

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
      </form>
    </AuthLayout>
  );
}
