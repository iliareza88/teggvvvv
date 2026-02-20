import React, { useState, useEffect } from "react";
import { 
  Shield, 
  RefreshCw, 
  Copy, 
  ExternalLink, 
  Zap, 
  Server, 
  Settings2,
  CheckCircle2,
  AlertCircle,
  ChevronRight
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface Proxy {
  server: string;
  port: number;
  secret: string;
  original: string;
  ping: number;
}

export default function App() {
  const [proxies, setProxies] = useState<Proxy[]>([]);
  const [loading, setLoading] = useState(false);
  const [limit, setLimit] = useState(10);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchProxies = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/proxies?limit=${limit}`);
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || "Failed to fetch proxies");
      }
      const data = await response.json();
      setProxies(data);
    } catch (err: any) {
      setError(`خطا در دریافت پروکسی‌ها: ${err.message}`);
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const getPingColor = (ping: number) => {
    if (ping < 150) return "text-emerald-400";
    if (ping < 300) return "text-yellow-400";
    return "text-red-400";
  };

  useEffect(() => {
    fetchProxies();
  }, []);

  return (
    <div className="min-h-screen p-4 md:p-8 flex flex-col items-center justify-start bg-[#0c0c0e] text-white overflow-x-hidden" dir="rtl">
      {/* Header */}
      <motion.header 
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-4xl flex flex-col md:flex-row items-center justify-between mb-12 gap-6"
      >
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <Shield className="text-emerald-400 w-7 h-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight glow-text">TeleProxy Pro</h1>
            <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest">Secure MTProto Gateway</p>
          </div>
        </div>

        <div className="flex items-center gap-4 hardware-card p-2 rounded-2xl">
          <div className="flex items-center gap-2 px-4 border-l border-zinc-800">
            <Settings2 className="w-4 h-4 text-zinc-500" />
            <span className="text-xs text-zinc-400 font-medium">تعداد پروکسی:</span>
            <select 
              value={limit} 
              onChange={(e) => setLimit(Number(e.target.value))}
              className="bg-transparent text-emerald-400 text-sm font-bold outline-none cursor-pointer"
            >
              {[5, 10, 15, 20].map(n => (
                <option key={n} value={n} className="bg-[#151619]">{n}</option>
              ))}
            </select>
          </div>
          <button 
            onClick={fetchProxies}
            disabled={loading}
            className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-black px-6 py-2 rounded-xl font-bold transition-all active:scale-95 disabled:opacity-50 disabled:scale-100"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            <span>دریافت پروکسی</span>
          </button>
        </div>
      </motion.header>

      {/* Main Content */}
      <main className="w-full max-w-4xl">
        {error && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center gap-3 text-red-400"
          >
            <AlertCircle className="w-5 h-5" />
            <span className="text-sm font-medium">{error}</span>
          </motion.div>
        )}

        <div className="hardware-card rounded-3xl overflow-hidden">
          <div className="grid grid-cols-12 gap-4 p-4 border-b border-zinc-800 text-[10px] uppercase tracking-widest font-bold text-zinc-500">
            <div className="col-span-1 text-center">وضعیت</div>
            <div className="col-span-5 md:col-span-6">آدرس سرور</div>
            <div className="col-span-2 text-center">پینگ</div>
            <div className="col-span-4 md:col-span-3 text-center">عملیات</div>
          </div>

          <div className="min-h-[400px]">
            <AnimatePresence mode="popLayout">
              {loading ? (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-[400px] gap-4"
                >
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                    <Zap className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 text-emerald-400 animate-pulse" />
                  </div>
                  <p className="text-zinc-500 text-sm font-mono animate-pulse">در حال اسکن و تست پروکسی‌ها...</p>
                </motion.div>
              ) : proxies.length > 0 ? (
                proxies.map((proxy, idx) => (
                  <motion.div
                    key={proxy.server + proxy.port}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className="grid grid-cols-12 gap-4 p-4 items-center proxy-row"
                  >
                    <div className="col-span-1 flex justify-center">
                      <div className="status-indicator status-online" />
                    </div>
                    <div className="col-span-5 md:col-span-6 flex items-center gap-3 overflow-hidden">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800/50 flex items-center justify-center flex-shrink-0">
                        <Server className="w-4 h-4 text-zinc-400" />
                      </div>
                      <div className="flex flex-col overflow-hidden">
                        <span className="text-sm font-mono truncate text-zinc-200">{proxy.server}</span>
                        <span className="text-[10px] text-zinc-500 font-mono">PORT: {proxy.port}</span>
                      </div>
                    </div>
                    <div className="col-span-2 text-center">
                      <div className={`text-sm font-mono font-bold ${getPingColor(proxy.ping)}`}>
                        {proxy.ping}ms
                      </div>
                    </div>
                    <div className="col-span-4 md:col-span-3 flex items-center justify-center gap-2">
                      <button 
                        onClick={() => copyToClipboard(proxy.original, proxy.server)}
                        className="p-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 transition-colors group relative"
                        title="کپی لینک"
                      >
                        {copiedId === proxy.server ? (
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Copy className="w-4 h-4 text-zinc-400 group-hover:text-white" />
                        )}
                        <AnimatePresence>
                          {copiedId === proxy.server && (
                            <motion.span 
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute -top-8 left-1/2 -translate-x-1/2 text-[10px] bg-emerald-500 text-black px-2 py-1 rounded font-bold whitespace-nowrap"
                            >
                              کپی شد!
                            </motion.span>
                          )}
                        </AnimatePresence>
                      </button>
                      <a 
                        href={proxy.original}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 bg-zinc-800 hover:bg-emerald-500/20 hover:text-emerald-400 px-3 py-2 rounded-lg transition-all text-xs font-bold text-zinc-400"
                      >
                        <span>اتصال</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  </motion.div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center h-[400px] text-zinc-600">
                  <AlertCircle className="w-12 h-12 mb-4 opacity-20" />
                  <p>هیچ پروکسی فعالی یافت نشد.</p>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Footer Info */}
        <div className="mt-8 flex flex-col md:flex-row items-center justify-between gap-4 px-4">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">پینگ عالی</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-yellow-500" />
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">پینگ متوسط</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500" />
              <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">پینگ ضعیف</span>
            </div>
          </div>
          <p className="text-[10px] text-zinc-600 font-mono">
            v1.0.4 // SYSTEM_STABLE // {new Date().toLocaleDateString('fa-IR')}
          </p>
        </div>
      </main>

      {/* Background Decorative Elements */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none -z-10 overflow-hidden">
        <div className="absolute top-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-500/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full" />
      </div>
    </div>
  );
}
