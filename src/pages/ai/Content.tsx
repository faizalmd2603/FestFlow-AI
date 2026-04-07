import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "../../components/ui/Card";
import { Button } from "../../components/ui/Button";
import { Input, Label, Textarea } from "../../components/ui/Input";
import { generatePosterContent } from "../../lib/ai";
import ReactMarkdown from "react-markdown";
import { Sparkles, Copy, CheckCircle2 } from "lucide-react";

export function ContentStudio() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState("");
  const [copied, setCopied] = useState(false);

  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    const formData = new FormData(e.currentTarget);
    
    const content = await generatePosterContent(
      formData.get("eventName") as string,
      formData.get("theme") as string,
      formData.get("audience") as string
    );
    
    setResult(content);
    setIsLoading(false);
    setCopied(false);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">AI Content Studio</h1>
        <p className="text-slate-500 mt-1">Generate catchy poster text, captions, and hashtags instantly.</p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <Card className="md:col-span-5 h-fit">
          <CardHeader>
            <CardTitle>Event Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="eventName">Event Name</Label>
                <Input id="eventName" name="eventName" required placeholder="e.g. HackTheFuture 2026" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="theme">Theme / Vibe</Label>
                <Input id="theme" name="theme" required placeholder="e.g. Cyberpunk, Retro, Formal" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="audience">Target Audience</Label>
                <Input id="audience" name="audience" required placeholder="e.g. CS Students, All Departments" />
              </div>
              <Button type="submit" className="w-full mt-2" disabled={isLoading}>
                {isLoading ? (
                  <span className="flex items-center gap-2">Generating...</span>
                ) : (
                  <span className="flex items-center gap-2"><Sparkles size={16} /> Generate Content</span>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="md:col-span-7 min-h-[400px] flex flex-col">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Generated Content</CardTitle>
            {result && (
              <Button variant="outline" size="sm" onClick={copyToClipboard}>
                {copied ? <CheckCircle2 size={16} className="text-emerald-500 mr-2" /> : <Copy size={16} className="mr-2" />}
                {copied ? "Copied!" : "Copy All"}
              </Button>
            )}
          </CardHeader>
          <CardContent className="flex-1 bg-slate-50/50 m-4 rounded-xl border border-slate-100 overflow-auto p-6">
            {result ? (
              <div className="prose prose-slate max-w-none prose-headings:text-indigo-900 prose-a:text-indigo-600">
                <ReactMarkdown>{result}</ReactMarkdown>
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 space-y-4">
                <Sparkles size={48} className="text-slate-200" />
                <p>Fill out the details and hit generate to see the magic.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
