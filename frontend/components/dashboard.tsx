// "use client"
// import { IconAlertTriangle, IconBellRinging } from "@tabler/icons-react"
// import { motion } from "framer-motion"
// import { ScrollArea } from "@/components/ui/scroll-area"
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
// import { useState } from "react"

// const Dashboard = () => {
//   const cameras = [
//     { id: 1, name: "Main Entrance" },
//     { id: 2, name: "Parking Lot" },
//     { id: 3, name: "Side Entrance" },
//     { id: 4, name: "Lobby" },
//     { id: 5, name: "Cafeteria" },
//   ]

//   const [activeCamera, setActiveCamera] = useState(1)

//   return (
//     <div className="flex flex-1 p-4 bg-white dark:bg-neutral-900">
//       <div className="flex-1 pr-4">
//         <Alert variant="destructive" className="mb-4">
//           <IconAlertTriangle className="h-4 w-4" />
//           <AlertTitle>Warning</AlertTitle>
//           <AlertDescription>Weapon detected at Main Entrance. Security personnel alerted.</AlertDescription>
//         </Alert>
//         <div className="relative">
//           <img
//             src="/placeholder.svg?height=400&width=600"
//             alt="Main Camera Feed"
//             className="w-full h-[400px] object-cover rounded-lg shadow-lg"
//           />
//         </div>
//         <div className="mt-4 relative">
//           <div className="flex space-x-2 overflow-x-auto pb-2">
//             {cameras.map((camera) => (
//               <div key={camera.id} className="flex flex-col items-center">
//                 <img
//                   src={`/placeholder.svg?height=100&width=150&text=Camera ${camera.id}`}
//                   alt={`Camera ${camera.id}`}
//                   className="w-[150px] h-[100px] object-cover rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 cursor-pointer"
//                   onClick={() => setActiveCamera(camera.id)}
//                 />
//                 <span className="mt-2 text-sm text-gray-600 dark:text-gray-400">{camera.name}</span>
//               </div>
//             ))}
//           </div>
//         </div>
//       </div>
//       <div className="w-[30%] bg-gray-100 dark:bg-neutral-800 rounded-lg p-4 shadow-lg">
//         <h2 className="text-lg font-semibold mb-4 flex items-center">
//           <IconBellRinging className="mr-2 h-5 w-5 text-red-500" />
//           Alert Messages
//         </h2>
//         <ScrollArea className="h-[calc(100vh-10rem)]">
//           {[1, 2, 3, 4, 5].map((i) => (
//             <motion.div
//               key={i}
//               initial={{ opacity: 0, x: -20 }}
//               animate={{ opacity: 1, x: 0 }}
//               transition={{ duration: 0.3, delay: i * 0.1 }}
//               className="mb-4 p-4 bg-white dark:bg-neutral-700 rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300"
//             >
//               <h3 className="font-semibold text-red-600 dark:text-red-400">Weapon Detected</h3>
//               <p className="text-sm mt-1">
//                 Camera {i}: Firearm detected at 14:3{i}
//               </p>
//               <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Location: Main Entrance</p>
//             </motion.div>
//           ))}
//         </ScrollArea>
//       </div>
//     </div>
//   )
// }

// export default Dashboard

"use client";
import { useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { motion } from "framer-motion";
import {
  IconAlertTriangle,
  IconBellRinging,
  IconBroadcast,
  IconCamera,
  IconAdjustments,
  IconTargetArrow,
  IconTrendingUp,
  IconWaveSine,
} from "@tabler/icons-react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import axios from "axios";
import { API_BASE_URL, getApiUrl } from "@/lib/api";

type Severity = "critical" | "warning" | "info";

type LiveAlert = {
  id: string;
  message: string;
  location?: string;
  timestamp?: string;
  confidence?: number;
  weapon?: string;
  severity?: Severity;
  screenshot?: string | null;
};

const fallbackAlerts: LiveAlert[] = [
  {
    id: "fallback-1",
    message: "Handgun detected with 92% confidence.",
    location: "Main Entrance",
    timestamp: "2025-01-01T09:58:00.000Z",
    confidence: 0.92,
    weapon: "Handgun",
    severity: "critical",
  },
  {
    id: "fallback-2",
    message: "Knife detected. Security notified.",
    location: "Cafeteria",
    timestamp: "2025-01-01T09:52:00.000Z",
    confidence: 0.74,
    weapon: "Knife",
    severity: "warning",
  },
  {
    id: "fallback-3",
    message: "Suspicious object flagged for manual review.",
    location: "Parking Lot",
    timestamp: "2025-01-01T09:45:00.000Z",
    confidence: 0.58,
    weapon: "Unknown",
    severity: "info",
  },
];

type StatusCard = {
  label: string;
  value: string;
  change: string;
  tone: "positive" | "warning" | "neutral";
  barClass: string;
};

type SummaryResponse = {
  total_detections: number;
  detections_24h: number;
  critical_alerts: number;
  system_health: number;
  mean_response_seconds: number;
  updated_at?: string;
  latest_detection?: LiveAlert | null;
};

const cameraDeck = [
  { id: 1, name: "Main Entrance", status: "Critical", temperature: "44°C" },
  { id: 2, name: "Parking Lot", status: "Stable", temperature: "39°C" },
  { id: 3, name: "Lobby West", status: "Stable", temperature: "36°C" },
  { id: 4, name: "Side Corridor", status: "Review", temperature: "41°C" },
];

const diagnostics = [
  {
    label: "GPU Utilization",
    value: "68%",
    progress: 68,
  },
  {
    label: "Inference Latency",
    value: "124 ms",
    progress: 40,
  },
  {
    label: "Network Stability",
    value: "99.1%",
    progress: 82,
  },
];

const responsePlaybooks = [
  {
    title: "Auto Lockdown",
    detail: "Triggers entry barriers + silent alarm.",
    active: true,
  },
  {
    title: "Broadcast Only",
    detail: "Inform personnel without physical locks.",
    active: false,
  },
  {
    title: "Manual Override",
    detail: "Operators take direct feed control.",
    active: false,
  },
];

const formatTime = (iso?: string) => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";

  const hours = date.getUTCHours();
  const minutes = date.getUTCMinutes();
  const suffix = hours >= 12 ? "PM" : "AM";
  const normalizedHours = ((hours + 11) % 12) + 1;
  return `${normalizedHours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")} ${suffix}`;
};

const Dashboard = () => {
  const [activeCamera, setActiveCamera] = useState(1);
  const [alerts, setAlerts] = useState<LiveAlert[]>([]);
  const [summary, setSummary] = useState<SummaryResponse | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await axios.get(getApiUrl("/api/summary"));
        setSummary(response.data);
      } catch (error) {
        console.error("Error fetching summary:", error);
      }
    };

    fetchSummary();

    const socket = io(API_BASE_URL);
    socket.on("detection", (payload) => {
      const normalized: LiveAlert = {
        id: `${Date.now()}-${Math.random()}`,
        message: payload?.message ?? "Weapon detection received.",
        location: payload?.location ?? payload?.camera ?? "Unknown zone",
        timestamp: payload?.timestamp ?? new Date().toISOString(),
        confidence: payload?.confidence ?? payload?.score,
        weapon: payload?.weapon ?? payload?.weapon_type,
        severity: payload?.severity ?? "critical",
        screenshot: payload?.screenshot ?? null,
      };
      setAlerts((prev) => [normalized, ...prev].slice(0, 8));
      setSummary((prev) =>
        prev
          ? {
              ...prev,
              total_detections: prev.total_detections + 1,
              detections_24h: prev.detections_24h + 1,
              critical_alerts:
                normalized.severity === "critical"
                  ? prev.critical_alerts + 1
                  : prev.critical_alerts,
              latest_detection: normalized,
            }
          : prev
      );
    });
    return () => {
      socket.disconnect();
    };
  }, []);

  const displayAlerts = alerts.length ? alerts : fallbackAlerts;

  const statusCards: StatusCard[] = [
    {
      label: "Detections (24h)",
      value: `${summary?.detections_24h ?? displayAlerts.length}`,
      change: `${summary?.total_detections ?? displayAlerts.length} total logged`,
      tone: "positive",
      barClass: "w-full",
    },
    {
      label: "Critical Alerts",
      value: `${summary?.critical_alerts ?? 0}`.padStart(2, "0"),
      change: `${displayAlerts.length} visible in feed`,
      tone: "warning",
      barClass: "w-2/3",
    },
    {
      label: "Mean Response",
      value: `${summary?.mean_response_seconds ?? 42}s`,
      change: "Operator relay enabled",
      tone: "positive",
      barClass: "w-3/4",
    },
    {
      label: "System Health",
      value: `${summary?.system_health ?? 96}%`,
      change: summary?.updated_at ? "Backend synced" : "Using fallback",
      tone: "neutral",
      barClass: "w-11/12",
    },
  ];

  const timelineEvents = useMemo(() => {
    if (displayAlerts.length === 0) return [];
    return displayAlerts.map((alert, idx) => ({
      id: alert.id ?? `timeline-${idx}`,
      time: formatTime(alert.timestamp),
      location: alert.location ?? "Unknown zone",
      message: alert.message,
      severity: alert.severity ?? (idx === 0 ? "critical" : "warning"),
      confidence: alert.confidence,
    }));
  }, [displayAlerts]);

  return (
    <div className="relative min-h-[calc(100vh-96px)] overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 opacity-60">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.25),_transparent_45%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(248,113,113,0.25),transparent_30%)]" />
        <div className="absolute inset-0 backdrop-blur-[120px]" />
      </div>
      <div className="relative z-10 px-6 py-10 space-y-8">
        <section className="flex flex-wrap gap-6 justify-between items-start">
          <div>
            <div className="flex items-center gap-3">
              <Badge className="bg-red-500/90">Live escalation</Badge>
              <span className="text-sm text-white/70">
                Monitoring {cameraDeck.length} vantage points
              </span>
            </div>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">
              Central Surveillance Grid
            </h2>
            <p className="text-white/70 max-w-2xl">
              Fusion of camera streams, detection analytics, and response
              automation in one mission dashboard. Operators see context,
              confidence, and escalation paths instantly.
            </p>
          </div>
          <div className="flex gap-3">
            <Button
              variant="outline"
              className="border-white/20 text-white hover:bg-white/10"
            >
              <IconBroadcast className="h-4 w-4 mr-2" />
              Stream Matrix
            </Button>
            <Button className="bg-red-500 hover:bg-red-600">
              <IconTargetArrow className="h-4 w-4 mr-2" />
              Initiate Response
            </Button>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {statusCards.map((card) => (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-white/5 px-4 py-5 backdrop-blur-xl shadow-lg shadow-black/30"
            >
              <p className="text-xs uppercase tracking-wide text-white/60">
                {card.label}
              </p>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-3xl font-semibold">{card.value}</span>
                <span
                  className={`text-xs ${
                    card.tone === "positive"
                      ? "text-emerald-400"
                      : card.tone === "warning"
                        ? "text-amber-300"
                        : "text-white/70"
                  }`}
                >
                  {card.change}
                </span>
              </div>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                <div
                  className={`h-full rounded-full ${
                    card.tone === "positive"
                      ? "bg-emerald-400"
                      : card.tone === "warning"
                        ? "bg-amber-300"
                        : "bg-blue-300"
                  } ${card.barClass}`}
                />
              </div>
            </div>
          ))}
        </section>

        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 space-y-6">
            <div className="rounded-[24px] border border-white/10 bg-black/30 shadow-2xl shadow-black/40 backdrop-blur-2xl">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div>
                  <p className="text-sm uppercase tracking-wide text-white/60">
                    Live feed — {cameraDeck[activeCamera - 1]?.name ?? "Camera"}
                  </p>
                  <p className="text-xl font-semibold">Inference overlay</p>
                </div>
                <div className="flex gap-2">
                  <Badge variant="secondary" className="bg-white/10 text-white">
                    4K / 30fps
                  </Badge>
                  <Badge variant="secondary" className="bg-emerald-500/20 text-emerald-200">
                    Normalized
                  </Badge>
                </div>
              </div>
              <div className="relative px-6 py-4">
                <div className="relative rounded-2xl border border-white/5 overflow-hidden shadow-lg shadow-black/40">
                  <img
                    src={getApiUrl("/stream")}
                    alt="Live Camera Feed"
                    className="w-full h-[420px] object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent via-black/10 to-black/60 pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap gap-3">
                    <div className="rounded-xl bg-black/60 px-4 py-2 text-sm">
                      <p className="text-xs uppercase text-white/60">
                        Bounding boxes
                      </p>
                      <p className="font-semibold">3 anomalies tracked</p>
                    </div>
                    <div className="rounded-xl bg-black/60 px-4 py-2 text-sm">
                      <p className="text-xs uppercase text-white/60">Confidence</p>
                      <p className="font-semibold">
                        {(displayAlerts[0]?.confidence ?? 0.92) * 100 > 100
                          ? "92%"
                          : `${Math.round(
                              (displayAlerts[0]?.confidence ?? 0.92) * 100
                            )}%`}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  {["thermal", "optical", "smart zoom"].map((mode) => (
                    <button
                      key={mode}
                      className={`rounded-full border px-3 py-1 text-xs uppercase tracking-wide transition ${
                        mode === "optical"
                          ? "border-white bg-white text-slate-900"
                          : "border-white/20 text-white/70 hover:border-white/60"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>
              <div className="border-t border-white/10 px-6 py-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div className="flex items-center gap-2 text-sm text-white/70">
                    <IconWaveSine className="h-4 w-4" />
                    Signal Locked · 32 Mbps
                  </div>
                  <div className="flex items-center gap-2 text-sm text-white/70">
                    <IconAdjustments className="h-4 w-4" />
                    Auto-stabilization engaged
                  </div>
                  <Button variant="ghost" className="ml-auto text-white hover:bg-white/10">
                    Recalibrate Feed
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {cameraDeck.map((camera) => (
                <button
                  key={camera.id}
                  onClick={() => setActiveCamera(camera.id)}
                  className={`rounded-2xl border px-4 py-4 text-left transition ${
                    activeCamera === camera.id
                      ? "border-white bg-white/10 shadow-lg shadow-black/30"
                      : "border-white/10 bg-black/20 hover:border-white/40"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="rounded-xl bg-white/10 p-2">
                      <IconCamera className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm uppercase text-white/60">
                        Camera {camera.id.toString().padStart(2, "0")}
                      </p>
                      <p className="text-lg font-semibold">{camera.name}</p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-sm">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs ${
                        camera.status === "Critical"
                          ? "bg-red-500/20 text-red-200"
                          : camera.status === "Review"
                            ? "bg-amber-400/20 text-amber-200"
                            : "bg-emerald-500/10 text-emerald-200"
                      }`}
                    >
                      {camera.status}
                    </span>
                    <span className="text-white/60">{camera.temperature}</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-[24px] border border-white/10 bg-white/5 shadow-2xl shadow-black/40 backdrop-blur-xl">
              <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <IconBellRinging className="h-5 w-5 text-amber-300" />
                  <p className="font-semibold">Alert feed</p>
                </div>
                <Badge variant="secondary" className="bg-amber-200/20 text-amber-200">
                  {displayAlerts.length} active
                </Badge>
              </div>
              <ScrollArea className="h-[360px] px-6 py-4">
                <div className="space-y-4">
                  {displayAlerts.map((alert, idx) => (
                    <motion.div
                      key={alert.id ?? idx}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.3, delay: idx * 0.05 }}
                      className="rounded-2xl border border-white/10 bg-black/30 p-4"
                    >
                      <div className="flex items-center justify-between text-xs uppercase tracking-wide">
                        <span className="text-white/50">
                          {alert.location ?? "Unknown zone"}
                        </span>
                        <span className="text-white/40">
                          {formatTime(alert.timestamp)}
                        </span>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-white">
                        {alert.message}
                      </p>
                      <div className="mt-3 flex items-center justify-between text-xs text-white/60">
                        <span>
                          {alert.weapon ?? "Weapon"} ·{" "}
                          {Math.round((alert.confidence ?? 0.8) * 100)}% confidence
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            alert.severity === "critical"
                              ? "bg-red-500/20 text-red-200"
                              : alert.severity === "warning"
                                ? "bg-amber-400/20 text-amber-200"
                                : "bg-slate-500/20 text-slate-200"
                          }`}
                        >
                          {alert.severity ?? "info"}
                        </span>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </ScrollArea>
            </div>

            <div className="rounded-[24px] border border-white/10 bg-black/30 p-5 shadow-2xl shadow-black/40 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between">
                <p className="font-semibold">System diagnostics</p>
                <IconTrendingUp className="h-5 w-5 text-emerald-300" />
              </div>
              {diagnostics.map((item) => (
                <div key={item.label}>
                  <div className="flex items-center justify-between text-sm text-white/70">
                    <span>{item.label}</span>
                    <span>{item.value}</span>
                  </div>
                  <Progress
                    value={item.progress}
                    className="mt-2 h-2 bg-white/10 data-[state=complete]:bg-emerald-400"
                  />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="grid gap-6 pb-6 lg:grid-cols-12">
          <div className="lg:col-span-7 rounded-[24px] border border-white/10 bg-black/30 p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Response timeline</p>
              <Badge variant="secondary" className="bg-white/10 text-white">
                Last {timelineEvents.length} events
              </Badge>
            </div>
            <div className="mt-4 space-y-6">
              {timelineEvents.map((event, idx) => (
                <div key={event.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span
                      className={`h-10 w-10 rounded-full flex items-center justify-center text-sm font-semibold ${
                        event.severity === "critical"
                          ? "bg-red-500/20 text-red-200"
                          : event.severity === "warning"
                            ? "bg-amber-400/20 text-amber-200"
                            : "bg-slate-500/20 text-slate-200"
                      }`}
                    >
                      {idx + 1}
                    </span>
                    {idx !== timelineEvents.length - 1 && (
                      <div className="h-12 w-px bg-white/10" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs uppercase text-white/50">
                      {event.time} · {event.location}
                    </p>
                    <p className="mt-1 font-medium">{event.message}</p>
                    <p className="text-sm text-white/60">
                      Confidence {Math.round((event.confidence ?? 0.8) * 100)}% ·
                      Response assigned
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-5 rounded-[24px] border border-white/10 bg-black/30 p-6 backdrop-blur-xl space-y-4">
            <div className="flex items-center justify-between">
              <p className="font-semibold">Response playbooks</p>
              <Badge variant="secondary" className="bg-emerald-400/20 text-emerald-200">
                Adaptive
              </Badge>
            </div>
            <div className="space-y-3">
              {responsePlaybooks.map((playbook) => (
                <button
                  key={playbook.title}
                  className={`w-full rounded-2xl border px-4 py-3 text-left transition ${
                    playbook.active
                      ? "border-emerald-400 bg-emerald-400/10 text-white shadow-lg shadow-emerald-500/30"
                      : "border-white/10 bg-white/5 text-white/80 hover:border-white/40"
                  }`}
                >
                  <p className="font-semibold">{playbook.title}</p>
                  <p className="text-sm text-white/70">{playbook.detail}</p>
                </button>
              ))}
            </div>
            <div className="rounded-2xl border border-dashed border-white/20 bg-white/5 px-4 py-5 text-sm text-white/70">
              Configure escalation stacking, SMS relays, and third-party alerts
              per site. Changes propagate instantly to all operator clients.
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
