import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  Activity, 
  Cpu, 
  Database, 
  TrendingUp, 
  FileCode, 
  AlertCircle, 
  CheckCircle2, 
  RefreshCw,
  Terminal,
  Copy,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { analyzeMetricsLocally, OptimizationResult } from "@/services/optimizerService";

const SAMPLE_METRICS = `Pod: auth-service-7d8f9b6d5c-x2j4k
CPU Usage (Last 7 days):
- Avg: 120m
- Max: 450m
- P95: 280m
Memory Usage (Last 7 days):
- Avg: 256Mi
- Max: 512Mi
- P95: 410Mi
Current Config:
- CPU Request: 500m
- CPU Limit: 1000m
- Memory Request: 1024Mi
- Memory Limit: 2048Mi
Trends:
- Traffic spikes daily at 09:00 UTC
- Memory leak suspected (slow linear increase over 48h)`;

export default function App() {
  const [metrics, setMetrics] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OptimizationResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!metrics.trim()) return;
    setLoading(true);
    setError(null);
    try {
      // Simulate a small delay for "processing" feel, even though it's local
      await new Promise(resolve => setTimeout(resolve, 600));
      const data = analyzeMetricsLocally(metrics);
      setResult(data);
    } catch (err) {
      setError("Analysis failed. Please check your metrics format.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="dark min-h-screen bg-[#0A0A0B] text-slate-200 font-sans selection:bg-blue-500/30">
      {/* Background Grid Effect */}
      <div className="fixed inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      
      <header className="relative border-b border-slate-800 bg-[#0A0A0B]/80 backdrop-blur-md z-10">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center shadow-[0_0_20px_rgba(37,99,235,0.4)]">
              <Activity className="text-white w-6 h-6" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white">KubeOptimus</h1>
              <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">Local Optimization Engine</p>
            </div>
          </div>
          <Badge variant="outline" className="border-slate-700 text-slate-400 font-mono">
            v1.0.4-stable
          </Badge>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 relative z-10">
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Input Section */}
          <div className="lg:col-span-5 space-y-6">
            <Card className="bg-slate-900/50 border-slate-800 shadow-2xl backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2 text-white">
                  <Terminal className="w-5 h-5 text-blue-400" />
                  Workload Metrics
                </CardTitle>
                <CardDescription className="text-slate-400">
                  Paste your container metrics, resource limits, and historical trends below.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Paste metrics here (e.g. CPU/Memory usage, requests, limits...)"
                  className="min-h-[300px] bg-slate-950 border-slate-800 text-slate-300 font-mono text-sm focus-visible:ring-blue-500/50 resize-none"
                  value={metrics}
                  onChange={(e) => setMetrics(e.target.value)}
                />
                <div className="flex gap-3">
                  <Button 
                    onClick={handleAnalyze} 
                    disabled={loading || !metrics.trim()}
                    className="flex-1 bg-blue-600 hover:bg-blue-500 text-white shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-all active:scale-95"
                  >
                    {loading ? (
                      <>
                        <RefreshCw className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <TrendingUp className="mr-2 h-4 w-4" />
                        Run Optimization
                      </>
                    )}
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setMetrics(SAMPLE_METRICS)}
                    className="border-slate-700 text-slate-300 hover:bg-slate-800"
                  >
                    Sample Data
                  </Button>
                </div>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 rounded-md bg-red-500/10 border border-red-500/20 flex items-start gap-2 text-red-400 text-sm"
                  >
                    <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                    <p>{error}</p>
                  </motion.div>
                )}
              </CardContent>
            </Card>

            <div className="p-4 rounded-xl bg-blue-500/5 border border-blue-500/10">
              <h3 className="text-sm font-semibold text-blue-400 mb-2 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Optimization Tips
              </h3>
              <ul className="text-xs text-slate-400 space-y-2 list-disc pl-4">
                <li>Provide P95 and Max metrics for better accuracy.</li>
                <li>Include current requests/limits to identify over-provisioning.</li>
                <li>Mention any known traffic patterns or batch jobs.</li>
              </ul>
            </div>
          </div>

          {/* Results Section */}
          <div className="lg:col-span-7">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="space-y-6"
                >
                  <div className="grid grid-cols-2 gap-4">
                    <Card className="bg-slate-900/50 border-slate-800">
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 rounded-md bg-purple-500/10">
                            <Cpu className="w-5 h-5 text-purple-400" />
                          </div>
                          <span className="text-sm font-medium text-slate-400">CPU Suggestion</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-white">{result.suggestions.cpu.request}</span>
                          <span className="text-xs text-slate-500 font-mono">REQ</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Limit: <span className="text-slate-300">{result.suggestions.cpu.limit}</span>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-slate-900/50 border-slate-800">
                      <CardContent className="pt-6">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="p-2 rounded-md bg-emerald-500/10">
                            <Database className="w-5 h-5 text-emerald-400" />
                          </div>
                          <span className="text-sm font-medium text-slate-400">Memory Suggestion</span>
                        </div>
                        <div className="flex items-baseline gap-2">
                          <span className="text-2xl font-bold text-white">{result.suggestions.memory.request}</span>
                          <span className="text-xs text-slate-500 font-mono">REQ</span>
                        </div>
                        <div className="text-xs text-slate-500 mt-1">
                          Limit: <span className="text-slate-300">{result.suggestions.memory.limit}</span>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <Tabs defaultValue="analysis" className="w-full">
                    <TabsList className="bg-slate-950 border border-slate-800 p-1 w-full justify-start">
                      <TabsTrigger 
                        value="analysis" 
                        className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-6"
                      >
                        Analysis
                      </TabsTrigger>
                      <TabsTrigger 
                        value="prediction" 
                        className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-6"
                      >
                        Prediction
                      </TabsTrigger>
                      <TabsTrigger 
                        value="yaml" 
                        className="data-[state=active]:bg-slate-800 data-[state=active]:text-white text-slate-400 px-6"
                      >
                        K8s YAML
                      </TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="analysis" className="mt-4 focus-visible:outline-none">
                      <Card className="bg-slate-900/50 border-slate-800 shadow-xl">
                        <CardHeader className="pb-2 border-b border-slate-800/50 mb-4">
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-md text-white">Resource Analysis</CardTitle>
                            <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                              {result.scalingDecision}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent>
                          <ScrollArea className="h-[350px] pr-4">
                            <div className="text-slate-300 text-sm leading-relaxed whitespace-pre-wrap font-sans">
                              {result.analysis}
                            </div>
                          </ScrollArea>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="prediction" className="mt-4 focus-visible:outline-none">
                      <Card className="bg-slate-900/50 border-slate-800 shadow-xl">
                        <CardHeader className="pb-2 border-b border-slate-800/50 mb-4">
                          <CardTitle className="text-md flex items-center gap-2 text-white">
                            <TrendingUp className="w-4 h-4 text-blue-400" />
                            Future Workload Trends
                          </CardTitle>
                        </CardHeader>
                        <CardContent>
                          <div className="p-6 rounded-lg bg-slate-950 border border-slate-800 text-slate-300 text-sm italic leading-relaxed">
                            "{result.prediction}"
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>

                    <TabsContent value="yaml" className="mt-4 focus-visible:outline-none">
                      <Card className="bg-slate-900/50 border-slate-800 shadow-xl">
                        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-800/50 mb-4">
                          <CardTitle className="text-md flex items-center gap-2 text-white">
                            <FileCode className="w-4 h-4 text-blue-400" />
                            Manifest Changes
                          </CardTitle>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="h-8 text-slate-400 hover:text-white hover:bg-slate-800"
                            onClick={() => copyToClipboard(result.yaml)}
                          >
                            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                          </Button>
                        </CardHeader>
                        <CardContent>
                          <div className="bg-slate-950 rounded-lg p-4 border border-slate-800 overflow-x-auto">
                            <pre className="text-xs font-mono text-blue-300/90 leading-relaxed">
                              <code>{result.yaml}</code>
                            </pre>
                          </div>
                        </CardContent>
                      </Card>
                    </TabsContent>
                  </Tabs>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="h-full flex flex-col items-center justify-center text-center p-12 border-2 border-dashed border-slate-800 rounded-2xl bg-slate-900/20"
                >
                  <div className="w-16 h-16 rounded-full bg-slate-800/50 flex items-center justify-center mb-4">
                    <Activity className="w-8 h-8 text-slate-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-slate-400 mb-2">Awaiting Metrics</h3>
                  <p className="text-slate-500 max-w-xs">
                    Paste your Kubernetes workload data on the left to generate heuristic-powered optimization suggestions.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-800 py-6 mt-12 bg-[#0A0A0B]/50">
        <div className="container mx-auto px-4 text-center">
          <p className="text-xs text-slate-600 font-mono">
            LOCAL HEURISTIC ENGINE • KUBERNETES RESOURCE OPTIMIZER
          </p>
        </div>
      </footer>
    </div>
  );
}
