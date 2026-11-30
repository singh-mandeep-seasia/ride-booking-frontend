import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Eye, EyeOff, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { registerSchema, type RegisterFormValues } from "@/schemas/auth.schema";
import type { UserRole } from "@/types";
import { cn } from "@/utils/cn";

interface SignupFormProps {
  role: Extract<UserRole, "customer" | "rider">;
  loginPath: string;
  submitLabel: string;
  submittingLabel?: string;
  loginPrompt: string;
  emailPlaceholder?: string;
}

export function SignupForm({
  role,
  loginPath,
  submitLabel,
  submittingLabel = "Creating account...",
  loginPrompt,
  emailPlaceholder = "you@example.com",
}: SignupFormProps) {
  const { register: registerUser, isLoading } = useAuth();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
  });

  const passwordValue = watch("password") ?? "";
  const passwordChecks = [
    { label: "6–8 characters", met: passwordValue.length >= 6 && passwordValue.length <= 8 },
    { label: "Uppercase letter", met: /[A-Z]/.test(passwordValue) },
    { label: "Lowercase letter", met: /[a-z]/.test(passwordValue) },
    { label: "Number", met: /[0-9]/.test(passwordValue) },
    { label: "No spaces", met: passwordValue.length > 0 && /^\S+$/.test(passwordValue) },
  ];

  const onSubmit = async (values: RegisterFormValues) => {
    await registerUser(
      {
        first_name: values.first_name,
        last_name: values.last_name,
        email: values.email,
        phone: values.phone,
        password: values.password,
        role,
        referral_code: values.referral_code?.trim() || null,
      },
      loginPath
    );
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="first_name">First name</Label>
          <Input
            id="first_name"
            autoComplete="given-name"
            placeholder="Aarav"
            maxLength={20}
            aria-invalid={Boolean(errors.first_name)}
            {...register("first_name")}
          />
          {errors.first_name && (
            <p role="alert" className="text-xs text-red-600">
              {errors.first_name.message}
            </p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="last_name">Last name</Label>
          <Input
            id="last_name"
            autoComplete="family-name"
            placeholder="Sharma"
            maxLength={20}
            aria-invalid={Boolean(errors.last_name)}
            {...register("last_name")}
          />
          {errors.last_name && (
            <p role="alert" className="text-xs text-red-600">
              {errors.last_name.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="email">Email address</Label>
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

        <div className="space-y-1.5">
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
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="password">Password (6–8 characters)</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            autoComplete="new-password"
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

        <ul className="grid grid-cols-2 gap-x-3 gap-y-1 pt-1 text-[11px]">
          {passwordChecks.map((rule) => (
            <li
              key={rule.label}
              className={cn(
                "flex items-center gap-1.5 transition-colors",
                rule.met ? "text-emerald-700" : "text-neutral-400"
              )}
            >
              <Check className={cn("h-3 w-3 shrink-0", rule.met ? "opacity-100" : "opacity-40")} />
              <span>{rule.label}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="confirm_password">Confirm password</Label>
        <Input
          id="confirm_password"
          type={showPassword ? "text" : "password"}
          autoComplete="new-password"
          placeholder="Re-enter password"
          maxLength={8}
          aria-invalid={Boolean(errors.confirm_password)}
          {...register("confirm_password")}
        />
        {errors.confirm_password && (
          <p role="alert" className="text-xs text-red-600">
            {errors.confirm_password.message}
          </p>
        )}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="referral_code">Referral code (optional)</Label>
        <Input
          id="referral_code"
          autoComplete="off"
          placeholder="Optional referral code"
          maxLength={20}
          aria-invalid={Boolean(errors.referral_code)}
          {...register("referral_code")}
        />
        {errors.referral_code && (
          <p role="alert" className="text-xs text-red-600">
            {errors.referral_code.message}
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

      <p className="text-center text-sm text-neutral-500">
        {loginPrompt}{" "}
        <Link to={loginPath} className="font-semibold text-neutral-950 hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
