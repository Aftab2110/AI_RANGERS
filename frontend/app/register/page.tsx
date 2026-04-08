"use client";

import Link from "next/link";
import {
  IconArrowLeft,
  IconBadgeAd,
  IconIdBadge2,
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

export default function RegisterPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom,_rgba(248,113,113,0.25),_transparent_45%)]" />
      <div className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-b from-blue-400/10 via-slate-900/40 to-slate-950/80 blur-3xl" />
      <div className="relative z-10 mx-auto grid min-h-screen w-full max-w-6xl grid-cols-1 gap-12 px-6 py-12 lg:grid-cols-2 lg:px-12">
        <Card className="order-2 border-white/10 bg-white/10 backdrop-blur-2xl text-white lg:order-1">
          <CardHeader className="space-y-2">
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10">
              <IconIdBadge2 className="h-6 w-6" />
            </div>
            <CardTitle>Create mission access</CardTitle>
            <CardDescription className="text-white/70">
              Provision an operator account tied to your organization. All
              requests are audited by security operations.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <form className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="first-name">First name</Label>
                  <Input
                    id="first-name"
                    placeholder="Aftab"
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="last-name">Last name</Label>
                  <Input
                    id="last-name"
                    placeholder="Hussain"
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Work email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@security-hq.com"
                  className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="organization">Organization</Label>
                <Input
                  id="organization"
                  placeholder="Sentinel Labs"
                  className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm password</Label>
                  <Input
                    id="confirm-password"
                    type="password"
                    placeholder="••••••••"
                    className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">24/7 contact number</Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="+1 (555) 123-4567"
                  className="bg-white/5 border-white/20 text-white placeholder:text-white/40"
                />
              </div>
              <div className="space-y-3 text-sm text-white/70">
                <label className="flex items-center gap-2">
                  <Checkbox className="border-white/40 data-[state=checked]:bg-emerald-400" />
                  I confirm this device meets compliance requirements.
                </label>
                <label className="flex items-center gap-2">
                  <Checkbox className="border-white/40 data-[state=checked]:bg-emerald-400" />
                  I agree to the incident response SLA and terms.
                </label>
              </div>
              <Button className="w-full bg-blue-400 text-slate-950 hover:bg-blue-300">
                Submit access request
              </Button>
            </form>
            <div className="text-center text-sm text-white/70">
              Already cleared?{" "}
              <Link
                href="/login"
                className="font-medium text-blue-300 hover:text-blue-200"
              >
                Sign in instead
              </Link>
            </div>
          </CardContent>
        </Card>

        <div className="order-1 flex flex-col justify-between lg:order-2">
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
              <IconBadgeAd className="h-3.5 w-3.5" />
              Clearance Pipeline
            </div>
            <div>
              <h1 className="text-4xl font-semibold leading-tight">
                Vet and onboard operators with confidence
              </h1>
              <p className="mt-4 text-base text-white/70">
                Registration requests notify trusted admins and kick off the
                identity proofing workflow. Nothing is provisioned automatically
                without sign-off.
              </p>
            </div>
            <div className="grid gap-4 text-sm text-white/70">
              {[
                "SOC analysts can approve or deny in real time.",
                "Custom onboarding checklist ensures training is complete.",
                "Multi-factor enforcement baked into the enrollment flow.",
              ].map((item) => (
                <div
                  key={item}
                  className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
          <p className="mt-10 text-xs uppercase tracking-[0.3em] text-white/60">
            Need help? ops@sentinel-labs.io
          </p>
        </div>
      </div>
    </div>
  );
}

