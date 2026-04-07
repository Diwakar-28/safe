import { useState, useRef, useEffect } from "react";
import AppHeader from "@/components/AppHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { api } from "@/lib/api";
import { 
  FileText, 
  Upload, 
  CheckCircle2, 
  AlertCircle, 
  Search, 
  Stethoscope, 
  Activity, 
  ClipboardCheck,
  RefreshCcw,
  Loader2,
  Scan,
  Info
} from "lucide-react";

interface DynamicField {
  label: string;
  value: string;
}

interface ReportAnalysis {
  reportType: string;
  dynamicFields: DynamicField[];
  severity: "Low" | "Medium" | "High";
  modelUsed: string;
  extractedValues?: Record<string, string>;
}

const MedicalReport = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<ReportAnalysis | null>(null);
  const [extractedText, setExtractedText] = useState<string>("");
  const [showRawText, setShowRawText] = useState(false);
  const [backendStatus, setBackendStatus] = useState<"checking" | "online" | "offline">("checking");
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Check backend status on mount
  useEffect(() => {
    const checkStatus = async () => {
      try {
        const response = await fetch("http://localhost:8000/");
        if (response.ok) setBackendStatus("online");
        else setBackendStatus("offline");
      } catch {
        setBackendStatus("offline");
      }
    };
    checkStatus();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setResult(null);
      setProgress(0);
      setExtractedText("");
    }
  };

  const analyzeReport = async () => {
    if (!file) return;
    setIsAnalyzing(true);
    setProgress(5);
    setResult(null);
    setExtractedText("");

    console.log("Starting analysis for file:", file.name, "Type:", file.type);

    try {
      // Send file to the backend for OCR and ML analysis
      console.log("Sending file to Backend for OCR and AI Analysis...");
      setProgress(50);
      const analysis = await api.analyzeReport(file);
      console.log("Analysis Result received:", analysis.reportType);
      
      setResult(analysis);
      setProgress(100);
    } catch (error) {
      console.error("Clinical Analysis failed:", error);
      setProgress(0);
      setResult({
        reportType: "Analysis Error",
        dynamicFields: [
          { label: "System Error", value: "The analysis engine encountered an unexpected error." },
          { label: "Details", value: "A runtime error occurred during OCR or processing. This could be due to file corruption or server timeout." },
          { label: "Next Steps", value: "Please try uploading the file again or use a different format (JPG/PNG)." }
        ],
        severity: "Low",
        modelUsed: "Error-Handler"
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const severityStyles = {
    Low: "bg-green-100 text-green-800 border-green-200",
    Medium: "bg-yellow-100 text-yellow-800 border-yellow-200",
    High: "bg-red-100 text-red-800 border-red-200"
  };

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20">
      <AppHeader title="Medical Report Analysis" />
      
      <div className="mx-auto max-w-2xl px-4 py-8">
        {!result ? (
          <div className="space-y-8 animate-in fade-in duration-500">
            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-indigo-500 to-purple-500 text-white p-6">
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-3">
                    <FileText className="h-6 w-6" />
                    <div>
                      <CardTitle className="text-xl">Upload Your Report</CardTitle>
                      <CardDescription className="text-indigo-100">Upload an image or record for OCR analysis</CardDescription>
                    </div>
                  </div>
                  <Badge variant="outline" className={`rounded-full px-3 py-1 text-[10px] font-bold border-white/30 text-white ${backendStatus === 'online' ? 'bg-green-500/20' : 'bg-red-500/20'}`}>
                    {backendStatus === 'online' ? '● BACKEND ONLINE' : '● BACKEND OFFLINE (FALLBACK MODE)'}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="p-10">
                <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-3xl p-12 bg-slate-50/50 hover:bg-white hover:border-indigo-300 transition-all cursor-pointer relative group">
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                    accept=".pdf,.jpg,.jpeg,.png"
                  />
                  <div className="flex flex-col items-center gap-4 text-center">
                    <div className="h-16 w-16 rounded-full bg-indigo-50 flex items-center justify-center group-hover:scale-110 transition-transform">
                      {isAnalyzing ? (
                        <Scan className="h-8 w-8 text-indigo-500 animate-pulse" />
                      ) : (
                        <Upload className="h-8 w-8 text-indigo-500" />
                      )}
                    </div>
                    <div>
                      <p className="text-lg font-bold text-slate-800">
                        {file ? file.name : "Click to select or drag and drop"}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">Supports Image OCR (JPG, PNG) & PDFs</p>
                    </div>
                  </div>
                </div>

                {isAnalyzing && (
                  <div className="mt-6 space-y-2">
                    <div className="flex justify-between text-xs font-bold text-indigo-600 uppercase tracking-widest">
                      <span>{progress < 85 ? "OCR Scanning..." : "AI Clinical Inference..."}</span>
                      <span>{progress}%</span>
                    </div>
                    <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-indigo-500 transition-all duration-300 ease-out"
                        style={{ width: `${progress}%` }}
                      />
                    </div>
                  </div>
                )}

                <div className="mt-8 flex items-start gap-3 p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100">
                  <AlertCircle className="h-5 w-5 text-indigo-500 shrink-0 mt-0.5" />
                  <p className="text-xs text-indigo-700 font-medium leading-relaxed">
                    Our system uses <strong>OCR</strong> and <strong>Clinical NLP Rules</strong> to analyze your report. This is for informational purposes only.
                  </p>
                </div>

                <Button
                  onClick={analyzeReport}
                  disabled={!file || isAnalyzing}
                  className="w-full mt-8 rounded-2xl py-8 text-lg font-bold bg-gradient-to-r from-indigo-500 to-purple-500 text-white shadow-xl shadow-indigo-200 transition-all transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-5 w-5" />
                      Scan Medical Record
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : (
          <div className="space-y-6 animate-in fade-in slide-in-from-bottom-8 duration-500">
            <Card className="border-none shadow-xl shadow-slate-200/50 overflow-hidden">
              <CardHeader className="bg-slate-50 border-b border-slate-100 p-8 text-center">
                <div className="flex justify-center mb-4">
                  <div className="h-20 w-20 rounded-full bg-green-50 flex items-center justify-center">
                    <ClipboardCheck className="h-10 w-10 text-green-500" />
                  </div>
                </div>
                <Badge className={`mb-2 px-3 py-1 ${severityStyles[result.severity]}`} variant="outline">
                  {result.severity} Priority Finding
                </Badge>
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Badge className="bg-indigo-50 text-indigo-600 border-indigo-100 font-mono text-[10px] flex gap-1 items-center">
                    <CheckCircle2 className="h-3 w-3 text-green-500" />
                    Engine: {result.modelUsed} (Fully Trained)
                  </Badge>
                </div>
                <CardTitle className="text-2xl font-black text-slate-800 tracking-tight">Clinical Analysis</CardTitle>
                <CardDescription className="text-slate-500">OCR + Rule-Based Interpretation</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <FileText className="h-5 w-5 text-indigo-500" />
                    <h3 className="text-lg font-bold text-slate-800">Report Type</h3>
                  </div>
                  <p className="text-slate-700 font-semibold text-lg bg-indigo-50 p-4 rounded-2xl border border-indigo-100">
                    {result.reportType}
                  </p>
                </div>

                {result.dynamicFields?.map((field, idx) => (
                  <div key={idx} className="space-y-4 animate-in slide-in-from-bottom-2" style={{ animationDelay: `${idx * 100}ms` }}>
                    <div className="flex items-center gap-3">
                      <div className="h-7 w-7 rounded-lg bg-indigo-100 flex items-center justify-center shrink-0 border border-indigo-200 shadow-sm">
                        <Activity className="h-4 w-4 text-indigo-600" />
                      </div>
                      <h3 className="text-lg font-black text-slate-800 tracking-tight">{field.label}</h3>
                    </div>
                    <p className={`text-slate-700 leading-relaxed p-4 rounded-2xl border shadow-sm whitespace-pre-line ${
                      idx === 0 
                        ? 'bg-gradient-to-r from-indigo-50 to-white border-indigo-200 font-semibold text-lg' 
                        : idx === result.dynamicFields.length - 1 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-white border-slate-200 text-[15px]'
                    }`}>
                      {field.value}
                    </p>
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button
                onClick={() => { setFile(null); setResult(null); setProgress(0); setExtractedText(""); }}
                variant="outline"
                className="flex-1 rounded-2xl py-6 border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <RefreshCcw className="mr-2 h-4 w-4" />
                Analyze Another
              </Button>
              <Button
                className="flex-1 rounded-2xl py-6 bg-slate-900 text-white hover:bg-slate-800"
              >
                Save Record
              </Button>
            </div>

            {extractedText && (
              <Card className="border-none bg-slate-100/50 shadow-sm overflow-hidden">
                <CardHeader className="p-4 border-b border-slate-200 flex flex-row items-center justify-between bg-slate-50">
                  <CardTitle className="text-xs font-bold uppercase tracking-widest text-slate-400">OCR Scanned Raw Text (Debugging)</CardTitle>
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    onClick={() => setShowRawText(!showRawText)}
                    className="text-[10px] h-6 px-2 text-indigo-500 font-bold"
                  >
                    {showRawText ? "Hide Text" : "Show Text"}
                  </Button>
                </CardHeader>
                {showRawText && (
                  <CardContent className="p-4">
                    <pre className="text-[10px] text-slate-500 font-mono whitespace-pre-wrap leading-relaxed">
                      {extractedText}
                    </pre>
                  </CardContent>
                )}
              </Card>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MedicalReport;
