'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { triggerToast } from '@/hooks/useToast';

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!email.trim()) {
      newErrors.email = 'Email address is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      newErrors.email = 'Enter a valid email address';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) {
      triggerToast('error', 'Please fill in all required fields correctly');
      return;
    }

    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      triggerToast('success', 'Welcome Back!', 'Logged in successfully.');
      router.push('/dashboard');
    }, 500);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 bg-[#F7F7FB]">
      <div className="max-w-md w-full bg-white border border-[#E2E1EC] rounded-2xl shadow-xs p-6 sm:p-8 space-y-6">
        {/* Header */}
        <div className="space-y-1">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#100E26]">
            Welcome back
          </h2>
          <p className="text-xs sm:text-sm text-[#5A586E]">
            Sign in to manage your digital catalogues, inquiries, and wholesale orders.
          </p>
        </div>

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Field */}
            <div>
              <label
                htmlFor="email"
                className="block text-xs font-semibold text-[#100E26] mb-1.5"
              >
                Email <span className="text-[#E11D48] mr-1">*</span>
              </label>
              <div
                className={`h-11 px-3.5 rounded-xl border bg-white flex items-center gap-2.5 transition-colors ${
                  errors.email
                    ? 'border-[#E11D48] ring-1 ring-[#E11D48]'
                    : 'border-[#E2E1EC] focus-within:border-[#4E45D5] focus-within:ring-1 focus-within:ring-[#4E45D5]'
                }`}
              >
                <Mail className="w-4 h-4 text-[#9493A8] shrink-0" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (errors.email) setErrors((prev) => ({ ...prev, email: '' }));
                  }}
                  placeholder="you@company.com"
                  className="w-full h-full text-xs text-[#100E26] placeholder-[#9493A8] bg-transparent focus:outline-none"
                />
              </div>
              {errors.email && (
                <span className="text-[11px] text-[#E11D48] mt-1 block font-medium">
                  {errors.email}
                </span>
              )}
            </div>

            {/* Password Field */}
            <div>
              <label
                htmlFor="password"
                className="block text-xs font-semibold text-[#100E26] mb-1.5"
              >
                Password <span className="text-[#E11D48] mr-1">*</span>
              </label>
              <div
                className={`h-11 px-3.5 rounded-xl border bg-white flex items-center gap-2.5 transition-colors ${
                  errors.password
                    ? 'border-[#E11D48] ring-1 ring-[#E11D48]'
                    : 'border-[#E2E1EC] focus-within:border-[#4E45D5] focus-within:ring-1 focus-within:ring-[#4E45D5]'
                }`}
              >
                <Lock className="w-4 h-4 text-[#9493A8] shrink-0" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (errors.password) setErrors((prev) => ({ ...prev, password: '' }));
                  }}
                  placeholder="Enter your password"
                  className="w-full h-full text-xs text-[#100E26] placeholder-[#9493A8] bg-transparent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-[#9493A8] hover:text-[#100E26] transition-colors shrink-0"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  tabIndex={-1}
                >
                  {showPassword ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && (
                <span className="text-[11px] text-[#E11D48] mt-1 block font-medium">
                  {errors.password}
                </span>
              )}
            </div>

            {/* Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full h-11 rounded-xl bg-[#4E45D5] hover:bg-[#4338CA] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-xs transition-all hover:shadow-md disabled:opacity-60 cursor-pointer"
              >
                {isLoading ? (
                  <span>Signing in...</span>
                ) : (
                  <>
                    <span>Sign In</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>

            {/* Sign Up Link */}
            <div className="text-center pt-2 text-xs text-[#5A586E]">
              Don&apos;t have an account?{' '}
              <Link
                href="/signup"
                className="font-bold text-[#4E45D5] hover:underline"
              >
                Create Account
              </Link>
            </div>
          </form>
      </div>
    </div>
  );
}
