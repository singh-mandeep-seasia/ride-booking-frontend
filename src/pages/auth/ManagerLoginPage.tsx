import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Shield, Sparkles } from "lucide-react";
import promoBusinessImg from "@/assets/images/promo-business.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { AuthLayout } from "@/layouts/AuthLayout";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";

export function ManagerLoginPage() {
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
    await login({ ...values, role: "manager" }, "manager");
  };

  return (
    <AuthLayout
      title="Operations Console"
      subtitle="Authorized managers only. Sign in with your administrator credentials."
      imageSrc={promoBusinessImg}
      imageAlt="Executive city skyline from vehicle interior"
      portalLabel="Manager Access"
    >
      <div className="mb-6 flex items-center gap-3 rounded-xl border border-neutral-200 bg-neutral-50 p-3.5 text-xs text-neutral-600">
        <Shield className="h-4 w-4 shrink-0 text-neutral-900" />
        <span>Public signup is disabled for operations &amp; admin accounts.</span>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="email">Work email</Label>
          <Input id="email" type="email" placeholder="ops@rydr.com" {...register("email")} />
          {errors.email && (
            <p className="text-xs text-red-600">{errors.email.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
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
              Verifying...
            </>
          ) : (
            "Access Manager Dashboard"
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
          onClick={() => loginDemo("manager")}
        >
          <Sparkles className="h-4 w-4 text-neutral-900" />
          Continue as Demo Manager
        </Button>
      </form>
    </AuthLayout>
  );
}
