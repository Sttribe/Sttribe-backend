import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Badge } from "./ui/badge";
import { Textarea } from "./ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";
import { useToast } from "../hooks/use-toast";
import { apiRequest } from "../lib/queryClient";
import { Brain, Download, FileText, Loader2, Sparkles, TrendingUp, Users, Calendar, DollarSign } from "lucide-react";

interface AIReportData {
  id: string;
  title: string;
  type: 'financial' | 'usage' | 'optimization' | 'trends';
  content: string;
  insights: string[];
  recommendations: string[];
  generatedAt: string;
  downloadUrl?: string;
}

export function AIReportGenerator() {
  const { toast } = useToast();
  const [reportType, setReportType] = useState<string>("");
  const [customPrompt, setCustomPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedReport, setGeneratedReport] = useState<AIReportData | null>(null);
  const [showReportDialog, setShowReportDialog] = useState(false);

  // Fetch user data for report generation
  const { data: userData } = useQuery({
    queryKey: ['/api/profile'],
  });

  const { data: tribes = [] } = useQuery({
    queryKey: ['/api/tribes'],
  });

  const { data: subscriptions = [] } = useQuery({
    queryKey: ['/api/subscriptions'],
  });

  const generateReport = useMutation({
    mutationFn: async (data: { type: string; prompt?: string }) => {
      const response = await apiRequest('POST', '/api/ai/generate-report', {
        reportType: data.type,
        customPrompt: data.prompt,
        userData: {
          tribes: tribes.length,
          subscriptions: subscriptions.length,
          totalMembers: tribes.reduce((acc: number, tribe: any) => acc + (tribe.members?.length || 0), 0),
          monthlySpend: subscriptions.reduce((acc: number, sub: any) => {
            const price = parseFloat(sub.ottService?.monthlyPrice || '0');
            return acc + (price / Math.max(1, sub.memberCount || 1));
          }, 0)
        }
      });
      return response.json();
    },
    onSuccess: (data) => {
      setGeneratedReport(data);
      setShowReportDialog(true);
      setIsGenerating(false);
      toast({
        title: "Report Generated",
        description: "Your AI report has been successfully generated.",
      });
    },
    onError: (error) => {
      setIsGenerating(false);
      toast({
        title: "Generation Failed",
        description: "Failed to generate AI report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const downloadReport = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await apiRequest('POST', `/api/ai/download-report/${reportId}`, {});
      return response.blob();
    },
    onSuccess: (blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `sttribe-ai-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast({
        title: "Download Started",
        description: "Your report is being downloaded.",
      });
    },
    onError: () => {
      toast({
        title: "Download Failed",
        description: "Failed to download report. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleGenerateReport = () => {
    if (!reportType) {
      toast({
        title: "Select Report Type",
        description: "Please select a report type before generating.",
        variant: "destructive",
      });
      return;
    }

    setIsGenerating(true);
    generateReport.mutate({ type: reportType, prompt: customPrompt });
  };

  const reportTypes = [
    {
      value: "financial",
      label: "Financial Analysis",
      description: "Analyze spending patterns and savings opportunities",
      icon: <DollarSign className="w-4 h-4" />
    },
    {
      value: "usage",
      label: "Usage Analytics",
      description: "Track subscription utilization across tribes",
      icon: <TrendingUp className="w-4 h-4" />
    },
    {
      value: "optimization",
      label: "Optimization Report",
      description: "Recommendations for better subscription management",
      icon: <Sparkles className="w-4 h-4" />
    },
    {
      value: "trends",
      label: "Trends Analysis",
      description: "Market trends and platform popularity insights",
      icon: <Calendar className="w-4 h-4" />
    }
  ];

  return (
    <>
      <Card className="border-purple-200 bg-gradient-to-br from-purple-50 to-blue-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            AI Report Generator (ASRA)
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reportTypes.map((type) => (
              <Card
                key={type.value}
                className={`cursor-pointer transition-all ${
                  reportType === type.value
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 hover:border-purple-300'
                }`}
                onClick={() => setReportType(type.value)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-2">
                    {type.icon}
                    <h3 className="font-semibold">{type.label}</h3>
                  </div>
                  <p className="text-sm text-gray-600">{type.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              Custom Analysis Prompt (Optional)
            </label>
            <Textarea
              placeholder="Describe specific aspects you want the AI to focus on..."
              value={customPrompt}
              onChange={(e) => setCustomPrompt(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-3">
            <Button
              onClick={handleGenerateReport}
              disabled={isGenerating || !reportType}
              className="flex-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Brain className="w-4 h-4 mr-2" />
                  Generate AI Report
                </>
              )}
            </Button>
          </div>

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{tribes.length}</div>
              <div className="text-xs text-gray-500">Active Tribes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{subscriptions.length}</div>
              <div className="text-xs text-gray-500">Subscriptions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {tribes.reduce((acc: number, tribe: any) => acc + (tribe.members?.length || 0), 0)}
              </div>
              <div className="text-xs text-gray-500">Total Members</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Report Display Dialog */}
      <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5" />
              {generatedReport?.title || 'AI Generated Report'}
            </DialogTitle>
          </DialogHeader>
          
          {generatedReport && (
            <div className="space-y-6">
              {/* Report Header */}
              <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <Badge variant="secondary" className="mb-2">
                    {generatedReport.type.charAt(0).toUpperCase() + generatedReport.type.slice(1)} Report
                  </Badge>
                  <p className="text-sm text-gray-600">
                    Generated on {new Date(generatedReport.generatedAt).toLocaleDateString()}
                  </p>
                </div>
                <Button
                  onClick={() => downloadReport.mutate(generatedReport.id)}
                  disabled={downloadReport.isPending}
                  variant="outline"
                >
                  {downloadReport.isPending ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Download className="w-4 h-4 mr-2" />
                  )}
                  Download PDF
                </Button>
              </div>

              {/* Report Content */}
              <div className="prose max-w-none">
                <div className="whitespace-pre-wrap text-gray-700">
                  {generatedReport.content}
                </div>
              </div>

              {/* Key Insights */}
              {generatedReport.insights && generatedReport.insights.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Key Insights</h3>
                  <div className="space-y-2">
                    {generatedReport.insights.map((insight, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg">
                        <TrendingUp className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{insight}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recommendations */}
              {generatedReport.recommendations && generatedReport.recommendations.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Recommendations</h3>
                  <div className="space-y-2">
                    {generatedReport.recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start gap-2 p-3 bg-green-50 rounded-lg">
                        <Sparkles className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                        <span className="text-sm">{recommendation}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}