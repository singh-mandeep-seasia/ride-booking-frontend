import { useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { loginSchema, type LoginFormValues } from "@/schemas/auth.schema";
import type { UserRole } from "@/types";
import { cn } from "@/utils/cn";

interface LoginFormProps {
  role: UserRole;
  emailLabel?: string;
  emailPlaceholder?: string;
  submitLabel: string;
  submittingLabel?: string;
  demoLabel: string;
  forgotPasswordPath?: string;
  footer?: ReactNode;
}

export function LoginForm({
  role,
  emailLabel = "Email address",
  emailPlaceholder = "you@example.com",
  submitLabel,
  submittingLabel = "Signing in...",
  demoLabel,
  forgotPasswordPath,
  footer,
}: LoginFormProps) {
  const { login, loginDemo, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: {
      mode: "email",
      email: "",
      phone: "",
      password: "",
    },
  });

  const mode = watch("mode");

  const handleModeChange = (nextMode: "email" | "phone") => {
    if (nextMode === mode) return;
    setValue("mode", nextMode);
    clearErrors(["email", "phone"]);
  };

  const onSubmit = async (values: LoginFormValues) => {
    const normalizedEmail = values.email?.trim().toLowerCase() || null;
    const normalizedPhone = values.phone?.replace(/[\s()-]/g, "").trim() || null;

    await login(
      {
        email: values.mode === "email" ? normalizedEmail : null,
        phone: values.mode === "phone" ? normalizedPhone : null,
        password: values.password,
        role,
      },
      role
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid grid-cols-2 rounded-lg bg-neutral-100 p-1" role="tablist" aria-label="Sign in method">
        {(["email", "phone"] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="tab"
            aria-selected={mode === option}
            onClick={() => handleModeChange(option)}
            className={cn(
              "rounded-md py-1.5 text-xs font-medium capitalize transition-colors",
              mode === option
                ? "bg-white text-neutral-950 shadow-sm"
                : "text-neutral-500 hover:text-neutral-800"
            )}
          >
            {option}
          </button>
        ))}
      </div>

      {mode === "email" ? (
        <div key="email-field" className="space-y-1.5">
          <Label htmlFor="email">{emailLabel}</Label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={emailPlaceholder}
            aria-invalid={Boolean(errors.email)}
            {...register("email")}
          />
          {errors.email && (
            <p role="alert" className="text-xs text-red-600">
              {errors.email.message}
            </p>
          )}
        </div>
      ) : (
        <div key="phone-field" className="space-y-1.5">
          <Label htmlFor="phone">Phone number</Label>
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            inputMode="numeric"
            placeholder="9876543210"
            maxLength={10}
            aria-invalid={Boolean(errors.phone)}
            {...register("phone")}
          />
          {errors.phone && (
            <p role="alert" className="text-xs text-red-600">
              {errors.phone.message}
            </p>
          )}
        </div>
      )}

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          {forgotPasswordPath && (
            <Link
              to={forgotPasswordPath}
              className="text-xs font-medium text-neutral-600 hover:text-neutral-950"
            >
              Forgot password?
            </Link>
          )}
        </div>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            placeholder="6 to 8 characters"
            maxLength={8}
            className="pr-10"
            aria-invalid={Boolean(errors.password)}
            {...register("password")}
          />
          <button
            type="button"
            onClick={() => setShowPassword((prev) => !prev)}
            className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-neutral-400 hover:text-neutral-700"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
        {errors.password && (
          <p role="alert" className="text-xs text-red-600">
            {errors.password.message}
          </p>
        )}
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={isLoading}>
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {submittingLabel}
          </>
        ) : (
          submitLabel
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
        disabled={isLoading}
        onClick={() => loginDemo(role)}
      >
        <Sparkles className="h-4 w-4 text-neutral-900" />
        {demoLabel}
      </Button>

      {footer}
    </form>
  );
}
