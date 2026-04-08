"use client";
import { useEffect, useState } from "react";
import { Sidebar, SidebarBody, SidebarLink } from "@/components/ui/sidebar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  IconAlertTriangle,
  IconBrandTabler,
  IconChartBar,
  IconClockHour4,
  IconHistory,
  IconMenu2,
  IconRadioactive,
  IconSettings,
  IconShieldCheck,
  IconX,
} from "@tabler/icons-react";
import Link from "next/link";
import { motion } from "framer-motion";
import Image from "next/image";
import Dashboard from "./dashboard";
import History from "./history";
import Analysis from "./analysis";
import AccountSettings from "./account-settings";

export default function SidebarDemo() {
  const [open, setOpen] = useState(false);
  const [activeTab, setActiveTab] = useState("Dashboard");
  const isCollapsed = !open;

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia("(min-width: 768px)").matches) {
      setOpen(true);
    }
  }, []);

  const links = [
    {
      label: "Dashboard",
      href: "#",
      icon: (
        <IconBrandTabler className="text-neutral-500 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "History",
      href: "#",
      icon: (
        <IconHistory className="text-neutral-500 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Analysis",
      href: "#",
      icon: (
        <IconChartBar className="text-neutral-500 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
    {
      label: "Settings",
      href: "#",
      icon: (
        <IconSettings className="text-neutral-500 dark:text-neutral-200 h-5 w-5 flex-shrink-0" />
      ),
    },
  ];

  const missionStats = [
    { label: "Online Cameras", value: "08 / 09" },
    { label: "Latency", value: "124ms" },
    { label: "Coverage", value: "94%" },
  ];

  const handleNavClick = (label: string) => {
    setActiveTab(label);
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 768px)").matches) {
      setOpen(false);
    }
  };

  const toggleSidebar = () => setOpen((prev) => !prev);

  return (
    <div className="flex h-screen bg-slate-100 dark:bg-neutral-950">
      <Sidebar open={open} setOpen={setOpen} hover={false}>
        <SidebarBody className="bg-white/80 dark:bg-neutral-900 justify-between gap-10 border-r border-white/30 dark:border-white/10 backdrop-blur-xl">
          <div className="flex flex-col flex-1 overflow-y-auto overflow-x-hidden">
            <div className="flex items-center justify-between">
              {open ? <Logo /> : <LogoIcon />}
            </div>
            <div className="mt-8 flex flex-col gap-1">
              {links.map((link, idx) => {
                const isActive = activeTab === link.label;
                return (
                  <SidebarLink
                    key={idx}
                    link={link}
                    onClick={() => handleNavClick(link.label)}
                    className={`rounded-xl px-3 py-2 transition-all duration-200 ${
                      isActive
                        ? "bg-slate-900/90 text-white shadow-lg shadow-slate-900/30 dark:bg-white/10 dark:text-white"
                        : "text-neutral-500 hover:bg-slate-100 dark:text-neutral-300 dark:hover:bg-white/5"
                    }`}
                  />
                );
              })}
            </div>
          </div>
          <div className={`mt-6 space-y-4 transition-all duration-200 ${isCollapsed ? "opacity-0 pointer-events-none" : "opacity-100"}`}>
            {!isCollapsed && (
              <>
                <div className="rounded-2xl border border-white/40 dark:border-white/10 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-4 shadow-2xl shadow-slate-900/50">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-white/70">
                    <IconShieldCheck className="h-4 w-4" />
                    Mission Control
                  </div>
                  <p className="text-lg font-semibold mt-2">Secure Perimeter</p>
                  <p className="text-sm text-white/70">
                    Automation and manual overrides in sync.
                  </p>
                  <Button
                    size="sm"
                    className="mt-4 w-full bg-white text-slate-900 hover:bg-slate-100"
                  >
                    View Protocols
                  </Button>
                </div>
                <div className="rounded-2xl border border-dashed border-slate-300 dark:border-white/10 p-4">
                  <div className="flex items-center gap-2 text-xs uppercase tracking-wide text-neutral-500 dark:text-neutral-400">
                    <IconRadioactive className="h-4 w-4" />
                    Live Snapshot
                  </div>
                  <div className="mt-3 space-y-2">
                    {missionStats.map((stat) => (
                      <div
                        key={stat.label}
                        className="flex items-center justify-between text-sm font-medium text-neutral-700 dark:text-neutral-200"
                      >
                        <span className="text-neutral-500 dark:text-neutral-400">
                          {stat.label}
                        </span>
                        <span>{stat.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        </SidebarBody>
      </Sidebar>
      <div className="flex-1 overflow-hidden flex flex-col">
        <header className="border-b border-slate-200/60 dark:border-white/5 bg-white/70 dark:bg-white/5 backdrop-blur-xl px-6 py-4 flex flex-wrap gap-4 items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="outline"
              size="icon"
              className="hidden md:inline-flex"
              onClick={toggleSidebar}
            >
              {open ? <IconX className="h-4 w-4" /> : <IconMenu2 className="h-4 w-4" />}
            </Button>
            <div>
              <Badge variant="secondary" className="uppercase tracking-wide">
                Live Network
              </Badge>
              <h1 className="text-2xl font-semibold text-slate-900 dark:text-white mt-2">
                Weapon Detection Command Center
              </h1>
              <p className="text-sm text-slate-500 dark:text-neutral-400">
                Monitor cameras, inspect incidents, tune responses.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500 dark:text-neutral-400 justify-end">
            <div className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 px-3 py-1.5">
              <IconClockHour4 className="h-4 w-4" />
              Updated now
            </div>
            <div className="flex items-center gap-2 rounded-full border border-slate-200 dark:border-white/10 px-3 py-1.5">
              <IconAlertTriangle className="h-4 w-4 text-amber-500" />
              Escalations open: 02
            </div>
            <Button variant="outline" size="sm" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button variant="outline" size="sm" asChild>
              <Link href="/register">Register</Link>
            </Button>
            <Button variant="outline" size="sm">
              Export Report
            </Button>
            <Button size="sm" className="bg-slate-900 text-white hover:bg-slate-800">
              Trigger Broadcast
            </Button>
          </div>
        </header>
        <div className="flex-1 overflow-auto">
          {activeTab === "Dashboard" && <Dashboard />}
          {activeTab === "History" && <History />}
          {activeTab === "Analysis" && <Analysis />}
          {activeTab === "Settings" && <AccountSettings />}
        </div>
      </div>
    </div>
  );
}

export const Logo = () => {
  return (
    <Link
      href="#"
      className="font-normal flex space-x-2 items-center text-sm text-black dark:text-white py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
      <motion.span
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-medium whitespace-pre"
      >
        Weapon Detection
      </motion.span>
    </Link>
  );
};

export const LogoIcon = () => {
  return (
    <Link
      href="#"
      className="font-normal flex space-x-2 items-center text-sm text-black dark:text-white py-1 relative z-20"
    >
      <div className="h-5 w-6 bg-black dark:bg-white rounded-br-lg rounded-tr-sm rounded-tl-lg rounded-bl-sm flex-shrink-0" />
    </Link>
  );
};
