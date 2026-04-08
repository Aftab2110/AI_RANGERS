"use client";

import Link from "next/link";
import {
  IconArrowLeft,
  IconShieldLock,
  IconSparkles,
} from "@tabler/icons-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

export default function LoginPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.25),_transparent_45%)]" />
      <div className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-b from-emerald-400/10 via-slate-900/40 to-slate-950/80 blur-3xl" />
      <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 gap-12 px-6 py-12 lg:grid-cols-2 lg:px-12">
        <div className="flex flex-col justify-between">
          <div className="flex items-center gap-3 text-sm text-white/70">
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-full border border-white/20 px-3 py-1 text-xs uppercase tracking-wide hover:border-white/50"
            >
              <IconArrowLeft className="h-3.5 w-3.5" />
              Back to console
            </Link>
          </div>
          <div className="mt-16 space-y-6 lg:mt-32">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 px-3 py-1 text-xs uppercase tracking-[0.25em] text-white/70">
              <IconSparkles className="h-3.5 w-3.5" />
              Secure Access
            </div>
            <div>
              <h1 className="text-4xl font-semibold leading-tight">
                Sign in to the Weapon Detection Command Center
              </h1>
              <p className="mt-4 text-base text-white/70">
                Centralized access to live feeds, analytics, and escalation
                playbooks. Your credentials enforce audit-ready activity logs.
              </p>
            </div>
            <ul className="space-y-3 text-sm text-white/70">
              {[
                "Single sign-on ready with audit trails.",
                "Role-based access helps isolate mission-critical controls.",
                "All sessions protected with adaptive MFA hooks.",
              ].map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2 rounded-xl bg-white/5 px-3 py-2"
                >
                  <span className="mt-1 h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="mt-10 text-xs uppercase tracking-[0.3em] text-white/60">
            © {new Date().getFullYear()} Sentinel Labs
          </p>
        </div>

        <Card className="relative border-white/10 bg-white/10 backdrop-blur-2xl text-white">
          <CardHeader className="space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
              <IconShieldLock className="h-6 w-6" />
            </div>
            <CardTitle>Welcome back</CardTitle>
            <CardDescription className="text-white/70">
              Use mission credentials or your SSO provider to resume monitoring.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@security-hq.com"
                  className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                  <Link
                    href="#"
                    className="text-xs text-emerald-300 hover:text-emerald-200"
                  >
                    Forgot password?
                  </Link>
                </div>
                <Input
                  id="password"
                  type="password"
                  placeholder="••••••••"
                  className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                />
              </div>
              <div className="flex items-center justify-between text-sm">
                <label className="flex items-center gap-2 text-white/70">
                  <Checkbox className="border-white/40 data-[state=checked]:bg-emerald-400" />
                  Remember this device
                </label>
                <span className="text-xs uppercase tracking-wide text-white/50">
                  MFA enforced
                </span>
              </div>
              <Button className="w-full bg-emerald-400 text-slate-950 hover:bg-emerald-300">
                Enter command center
              </Button>
            </form>
            <div className="text-center text-sm text-white/70">
              Need an account?{" "}
              <Link
                href="/register"
                className="font-medium text-emerald-300 hover:text-emerald-200"
              >
                Request access
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

