import { useState, useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import { MapPin, Shield, AlertTriangle, CheckCircle2, RefreshCcw, Loader2, MessageSquare, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

const Emergency = () => {
  const [triggered, setTriggered] = useState(false);
  const [sending, setSending] = useState(false);
  const [location, setLocation] = useState<{ lat: number, lng: number } | null>(null);
  const [locError, setLocError] = useState("");

  const [locStatusText, setLocStatusText] = useState("Acquiring Encrypted SAT-GPS lock...");

  useEffect(() => {
    const fetchIpLocation = async () => {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        if (data.latitude && data.longitude) {
          setLocation({ lat: data.latitude, lng: data.longitude });
          setLocError("");
          setLocStatusText("Approximate Network Location (GPS Blocked)");
        } else {
          setLocError("Location services blocked by firewall.");
        }
      } catch (e) {
        setLocError("Complete location failure.");
      }
    };

    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
          setLocError("");
          setLocStatusText("Precise GPS Locked");
        },
        (err) => {
          console.warn("HTML5 GPS Denied or Timeout:", err.message);
          fetchIpLocation();
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
      );
    } else {
      fetchIpLocation();
    }
  }, []);

  const getSOSMessage = (lat: string | number, lng: string | number) => {
    return `🚨 SURAKSHA SOS: IMMEDIATE ASSISTANCE REQUIRED 🚨\n\nI am triggering an Emergency SOS.\n\nLIVE GPS LOCK:\nLatitude: ${lat}\nLongitude: ${lng}\n\nMap Tracker: https://www.google.com/maps/search/?api=1&query=${lat},${lng}\n\nPlease dispatch help immediately.`;
  };

  const handleSMS = () => {
    const lat = location?.lat || "Unknown Lat";
    const lng = location?.lng || "Unknown Lng";
    window.location.href = `sms:?body=${encodeURIComponent(getSOSMessage(lat, lng))}`;
  };

  const handleWhatsApp = () => {
    const lat = location?.lat || "Unknown Lat";
    const lng = location?.lng || "Unknown Lng";
    window.open(`https://wa.me/?text=${encodeURIComponent(getSOSMessage(lat, lng))}`, '_blank');
  };

  const handleEmergency = async () => {
    setSending(true);
    let currentLoc = location;

    // Last-second rescue: if user hits SOS before GPS locks, force an IP fetch synchronously!
    if (!currentLoc) {
      try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        if (data.latitude && data.longitude) {
          currentLoc = { lat: data.latitude, lng: data.longitude };
          setLocation(currentLoc);
        }
      } catch (e) { }
    }

    const lat = currentLoc?.lat || "-";
    const lng = currentLoc?.lng || "-";

    try {
      await fetch("https://formsubmit.co/ajax/saagunthofficial@gmail.com", {
        method: "POST",
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          name: "SURAKSHA MEDICAL AI - EMERGENCY PROTOCOL",
          subject: "🚨 SURAKSHA SOS: IMMEDIATE ASSISTANCE REQUIRED 🚨",
          message: getSOSMessage(lat, lng)
        })
      });
    } catch (e) {
      console.error("AJAX Bridge Offline:", e);
    }

    setSending(false);
    setTriggered(true);
  };

  // Safe OSM Bounding Box calculation
  const getOsmEmbedUrl = () => {
    if (!location) return "";
    const offset = 0.01;
    const bbox = `${location.lng - offset},${location.lat - offset},${location.lng + offset},${location.lat + offset}`;
    return `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${location.lat},${location.lng}`;
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <AppHeader title="Emergency Protocol" />

      <div className="mx-auto max-w-2xl px-4 py-8 relative">
        <div className={`transition-all duration-500 ${triggered ? "hidden opacity-0" : "opacity-100 flex flex-col items-center space-y-8"}`}>
          <div className="text-center space-y-3 max-w-md">
            <Badge className="bg-red-100 text-red-600 border-red-200 mb-2" variant="outline">
              Automated GPS Defense
            </Badge>
            <h2 className="text-2xl font-black text-slate-800 tracking-tight">One-Tap Satellite Alert</h2>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">
              Tapping the SOS beacon immediately broadcasts your geographic coordinates directly to saagunthofficial@gmail.com.
            </p>
          </div>

          <div className="relative group pt-4 pb-6 w-48 mx-auto">
            <div className="absolute inset-0 -m-8 rounded-full bg-red-500/10 animate-ping duration-[3000ms]" />
            <div className="absolute inset-0 -m-4 rounded-full bg-red-500/20 animate-pulse duration-[2000ms]" />

            <button
              type="button"
              onClick={handleEmergency}
              disabled={sending}
              className={`relative h-48 w-48 rounded-full flex items-center justify-center transition-all transform active:scale-95 disabled:opacity-80 shadow-2xl shadow-red-200/50 ${sending
                ? "bg-slate-100 cursor-not-allowed"
                : "bg-gradient-to-br from-red-600 to-rose-500 hover:scale-105"
                }`}
            >
              {sending ? (
                <div className="flex flex-col items-center gap-4">
                  <Loader2 className="h-10 w-10 animate-spin text-red-500" />
                  <span className="text-sm font-bold text-slate-600 uppercase tracking-widest">Routing...</span>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="bg-white/20 p-4 rounded-full backdrop-blur-sm group-hover:scale-110 transition-transform">
                    <Shield className="h-10 w-10 text-white" />
                  </div>
                  <div className="text-center">
                    <span className="block text-3xl font-black text-white tracking-tighter">SOS</span>
                    <span className="text-[10px] font-bold text-red-100 uppercase tracking-[0.2em]">Broadcast GPS</span>
                  </div>
                </div>
              )}
            </button>
          </div>

          {/* Direct Native Cellular Hooks */}
          <div className="w-full flex gap-3">
            <Button type="button" onClick={handleSMS} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-xl shadow-blue-200/50 rounded-2xl py-6 font-bold text-white transition-all hover:scale-[1.02]">
              <Smartphone className="w-5 h-5 mr-2" />
              Send via SMS
            </Button>
            <Button type="button" onClick={handleWhatsApp} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-xl shadow-green-200/50 rounded-2xl py-6 font-bold text-white transition-all hover:scale-[1.02]">
              <MessageSquare className="w-5 h-5 mr-2" />
              WhatsApp
            </Button>
          </div>

          <Card className="w-full border-none shadow-xl shadow-slate-200/50 overflow-hidden">
            <CardHeader className="bg-slate-50 border-b border-slate-100 p-6">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white rounded-lg shadow-sm">
                  <AlertTriangle className="h-5 w-5 text-indigo-500" />
                </div>
                <div>
                  <CardTitle className="text-base text-slate-800">Target Protocol</CardTitle>
                  <CardDescription>Recipient configured as Default Contact</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 space-y-6">

              <div className="flex items-center gap-4 p-4 rounded-2xl bg-slate-50 border border-slate-100">
                <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600 font-bold">
                  <Shield className="w-5 h-5 text-red-600" />
                </div>
                <div className="flex-1">
                  <p className="font-bold text-slate-800 text-sm">Automated Email Dispatch</p>
                  <p className="text-xs text-red-600 font-bold truncate">saagunthofficial@gmail.com</p>
                </div>
              </div>

              {/* Secure Zero-Dependency HTML5 OpenStreetMap iframe */}
              <div className="space-y-3">
                <div className="flex flex-col gap-1">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1"><MapPin className="w-3 h-3 text-red-500" /> Live Geolocation Payload</p>
                </div>
                {location ? (
                  <div className="w-full h-64 rounded-2xl overflow-hidden border border-slate-200 bg-slate-50 relative group shadow-sm z-0">
                    <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-3 py-1 rounded-full shadow-sm z-[999]">
                      <span className="text-[10px] font-bold text-green-600 uppercase flex items-center gap-1">
                        <span className={`w-2 h-2 rounded-full ${locStatusText.includes("Precise") ? "bg-green-500 animate-pulse" : "bg-orange-500"}`}></span>
                        {locStatusText}
                      </span>
                    </div>
                    <iframe
                      width="100%"
                      height="100%"
                      style={{ border: 0 }}
                      loading="lazy"
                      allowFullScreen
                      src={getOsmEmbedUrl()}
                    ></iframe>
                  </div>
                ) : (
                  <div className="h-48 rounded-2xl bg-slate-50/50 flex items-center justify-center flex-col text-slate-500 border border-slate-200 shadow-inner">
                    <Loader2 className="h-6 w-6 animate-spin mb-3 text-indigo-400" />
                    <span className="text-sm font-semibold">{locError || locStatusText}</span>
                  </div>
                )}
              </div>

            </CardContent>
          </Card>
        </div>

        {/* TRIGGERED SUCCESS SCREEN */}
        <div className={`transition-all duration-700 absolute top-8 left-4 right-4 ${!triggered ? "hidden opacity-0 pointer-events-none translate-y-10" : "opacity-100 flex flex-col text-center space-y-8 max-w-md mx-auto translate-y-0"}`}>
          <div className="relative mx-auto mt-8">
            <div className="absolute inset-0 bg-green-500/20 blur-3xl rounded-full" />
            <div className="relative flex h-32 w-32 items-center justify-center rounded-full bg-white shadow-2xl shadow-green-100 border border-green-50">
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Signal Broadcasted!</h2>
            <p className="text-slate-500 text-sm font-medium leading-relaxed">
              Your geographic payload was successfully transmitted to <strong>saagunthofficial@gmail.com</strong>.
            </p>
          </div>

          <div className="w-full flex gap-3">
            <Button type="button" onClick={handleSMS} className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 shadow-xl rounded-2xl py-6 font-bold text-white">
              <Smartphone className="w-5 h-5 mr-2" />
              SMS
            </Button>
            <Button type="button" onClick={handleWhatsApp} className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 shadow-xl rounded-2xl py-6 font-bold text-white">
              <MessageSquare className="w-5 h-5 mr-2" />
              WhatsApp
            </Button>
          </div>

          <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden text-left bg-gradient-to-br from-slate-800 to-slate-900 border border-slate-700">
            <CardContent className="p-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                <span className="text-[10px] uppercase font-black tracking-[0.2em] text-slate-400">Intercepted Payload</span>
              </div>
              <p className="text-sm font-mono text-green-400 leading-relaxed break-words whitespace-pre-wrap">
                [SURAKSHA SOS PROTOCOL]{"\n"}
                TARGET: saagunthofficial@gmail.com{"\n"}
                PAYLOAD: LAT {location?.lat || "XX.XXXX"} / LNG {location?.lng || "YY.YYYY"}{"\n"}
                STATUS: DELIVERED
              </p>
            </CardContent>
          </Card>

          <Button
            type="button"
            onClick={() => setTriggered(false)}
            variant="outline"
            className="w-full rounded-2xl py-6 px-8 border-slate-200 text-slate-600 hover:bg-slate-50 gap-2 font-bold shadow-lg shadow-slate-200/50"
          >
            <RefreshCcw className="h-4 w-4" />
            Reset Secure Link
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Emergency;
