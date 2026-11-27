import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import riderLoginImg from "@/assets/images/rider-login.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/layouts/AuthLayout";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";

export function RiderLoginPage() {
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
    await login({ ...values, role: "rider" }, "rider");
  };

  return (
    <AuthLayout
      title="Driver Partner Sign In"
      subtitle="Go online, accept ride requests, and track your daily earnings."
      imageSrc={riderLoginImg}
      imageAlt="Driver cockpit view on city street"
      portalLabel="Driver Portal"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
          <Input id="email" type="email" placeholder="driver@example.com" {...register("email")} />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Password</Label>
            <Link
              to="/rider/forgot-password"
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
            "Sign in as Driver"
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
          onClick={() => loginDemo("rider")}
        >
          <Sparkles className="h-4 w-4 text-neutral-900" />
          Continue as Demo Driver
        </Button>

        <p className="text-center text-sm text-neutral-500">
          Want to drive with Rydr?{" "}
          <Link to="/rider/signup" className="font-semibold text-neutral-950 hover:underline">
            Apply as a driver
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
