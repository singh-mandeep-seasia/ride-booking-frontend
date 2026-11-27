import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import riderSignupImg from "@/assets/images/rider-signup.jpg";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AuthLayout } from "@/layouts/AuthLayout";
import { riderRegisterSchema, type RiderRegisterFormValues } from "@/schemas/auth.schema";
import { driverService } from "@/services/driver.service";
import { toast } from "@/store/toastStore";
import { handleAppError } from "@/utils/errorHandler";

export function RiderSignupPage() {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RiderRegisterFormValues>({
    resolver: zodResolver(riderRegisterSchema),
  });

  const onSubmit = async (values: RiderRegisterFormValues) => {
    setSubmitting(true);
    try {
      await driverService.register({
        full_name: values.full_name,
        email: values.email,
        phone: values.phone,
        license_number: values.license_number,
        password: values.password,
      });
      toast.success("Driver application submitted", "Sign in to upload your verification documents.");
      navigate("/rider/login");
    } catch (err) {
      const normalized = handleAppError(err, "rider.signup");
      toast.error("Registration failed", normalized.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Drive with VeloRide"
      subtitle="Register as a driver partner and upload your documents for verification."
      imageSrc={riderSignupImg}
      imageAlt="Driver standing beside a modern black sedan"
      portalLabel="Driver Onboarding"
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="space-y-1.5">
          <Label htmlFor="full_name">Full name</Label>
          <Input id="full_name" placeholder="Vikram Singh" {...register("full_name")} />
          {errors.full_name && (
            <p className="text-xs text-red-600">{errors.full_name.message}</p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="email">Email</Label>
            <Input id="email" type="email" placeholder="driver@example.com" {...register("email")} />
            {errors.email && <p className="text-xs text-red-600">{errors.email.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" type="tel" placeholder="+91 98765 43210" {...register("phone")} />
            {errors.phone && <p className="text-xs text-red-600">{errors.phone.message}</p>}
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="license_number">Driving licence number</Label>
          <Input id="license_number" placeholder="DL-1420110012345" {...register("license_number")} />
          {errors.license_number && (
            <p className="text-xs text-red-600">{errors.license_number.message}</p>
          )}
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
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

        <div className="space-y-1.5">
          <Label htmlFor="confirm_password">Confirm password</Label>
          <Input
            id="confirm_password"
            type={showPassword ? "text" : "password"}
            placeholder="Re-enter password"
            {...register("confirm_password")}
          />
          {errors.confirm_password && (
            <p className="text-xs text-red-600">{errors.confirm_password.message}</p>
          )}
        </div>

        <Button type="submit" size="lg" className="w-full" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            "Submit Driver Application"
          )}
        </Button>

        <p className="text-center text-sm text-neutral-500">
          Already registered?{" "}
          <Link to="/rider/login" className="font-semibold text-neutral-950 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
