import React, { useState, useEffect, useRef } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAppStore } from "../lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Badge } from "../components/ui/Badge";
import { formatDate, formatCurrency } from "../lib/utils";
import { ArrowLeft, Calendar, Clock, QrCode, Users, Wallet, Sparkles, X, Trash2, FileText, Share2, Download } from "lucide-react";
import { consultEvent, summarizeEvent } from "../lib/ai";
import ReactMarkdown from "react-markdown";
import QRCode from "qrcode";
import { db } from "../lib/firebase";
import { collection, query, where, onSnapshot } from "firebase/firestore";
import { Registration } from "../lib/mockData";

export function EventDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { state, checkInAttendee, deleteEvent } = useAppStore();
  const [showQR, setShowQR] = useState(false);
  const [qrCodeUrl, setQrCodeUrl] = useState("");
  const [aiConsultation, setAiConsultation] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [isConsulting, setIsConsulting] = useState(false);
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [registrations, setRegistrations] = useState<Registration[]>([]);

  const event = state.events.find((e) => e.id === id);
  const eventSchedules = state.schedules.filter((s) => s.eventId === id).sort((a, b) => a.time.localeCompare(b.time));
  const eventExpenses = state.expenses.filter((e) => e.eventId === id);
  const totalSpent = eventExpenses.reduce((acc, curr) => acc + curr.amount, 0);

  useEffect(() => {
    if (!id) return;
    
    // Generate QR Code
    const regUrl = `${window.location.origin}/#/register/${id}`;
    QRCode.toDataURL(regUrl, { width: 300, margin: 2 }, (err, url) => {
      if (!err) setQrCodeUrl(url);
    });

    // Fetch Registrations
    const unsub = onSnapshot(
      query(collection(db, "registrations"), where("eventId", "==", id)),
      (snapshot) => {
        const regs = snapshot.docs.map(doc => doc.data() as Registration);
        setRegistrations(regs);
      }
    );
    return () => unsub();
  }, [id]);

  if (!event) {
    return <div className="p-8 text-center">Event not found.</div>;
  }

  const handleConsultAI = async () => {
    setIsConsulting(true);
    const consultation = await consultEvent(event, eventSchedules);
    setAiConsultation(consultation);
    setIsConsulting(false);
  };

  const handleSummarizeAI = async () => {
    setIsSummarizing(true);
    const summary = await summarizeEvent(event, eventExpenses, eventSchedules);
    setAiSummary(summary);
    setIsSummarizing(false);
  };

  const handleDeleteEvent = async () => {
    if (window.confirm("Are you sure you want to delete this event? This action cannot be undone.")) {
      if (id) {
        await deleteEvent(id);
        navigate("/events");
      }
    }
  };

  const handleShareQR = async () => {
    if (navigator.share && qrCodeUrl) {
      try {
        const res = await fetch(qrCodeUrl);
        const blob = await res.blob();
        const file = new File([blob], 'event-qr.png', { type: 'image/png' });
        await navigator.share({
          title: `${event.name} Registration`,
          text: `Scan this QR code to register for ${event.name}!`,
          files: [file]
        });
      } catch (error: any) {
        if (error.name !== 'AbortError') {
          console.error("Error sharing:", error);
        }
      }
    } else {
      alert("Sharing is not supported on this device/browser.");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/events">
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">{event.name}</h1>
            <Badge variant="outline">{event.status}</Badge>
          </div>
          <p className="text-slate-500 mt-1">{event.theme}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Event Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-700 mb-6">{event.description}</p>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Calendar className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">Date</span>
                  </div>
                  <div className="font-semibold">{formatDate(event.date)}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Users className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">Attendees</span>
                  </div>
                  <div className="font-semibold">{event.attendees}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Wallet className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">Budget</span>
                  </div>
                  <div className="font-semibold">{formatCurrency(event.budget)}</div>
                </div>
                <div className="p-4 bg-slate-50 rounded-lg">
                  <div className="flex items-center gap-2 text-slate-500 mb-1">
                    <Wallet className="h-4 w-4" />
                    <span className="text-xs font-medium uppercase tracking-wider">Spent</span>
                  </div>
                  <div className="font-semibold text-indigo-600">{formatCurrency(totalSpent)}</div>
                </div>
              </div>
            </CardContent>
          </Card>

          {aiConsultation && (
            <Card className="border-indigo-200 bg-indigo-50/30">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-indigo-800 flex items-center gap-2">
                  <Sparkles className="h-5 w-5" /> AI Event Consultation
                </CardTitle>
                <Button variant="ghost" size="sm" onClick={() => setAiConsultation("")} className="text-slate-500 hover:text-slate-700">
                  <X className="h-4 w-4" />
                </Button>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm prose-slate max-w-none prose-headings:text-indigo-900">
                  <ReactMarkdown>{aiConsultation}</ReactMarkdown>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Schedule</CardTitle>
              <Button variant="outline" size="sm">Add Item</Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {eventSchedules.length > 0 ? (
                  eventSchedules.map((item, index) => (
                    <div key={item.id} className="relative pl-6 pb-6 last:pb-0">
                      {index !== eventSchedules.length - 1 && (
                        <div className="absolute left-[11px] top-6 bottom-0 w-px bg-slate-200"></div>
                      )}
                      <div className="absolute left-0 top-1.5 h-[22px] w-[22px] rounded-full border-4 border-white bg-indigo-600"></div>
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <div className="flex items-center text-sm font-medium text-slate-500 w-24">
                          <Clock className="mr-1.5 h-4 w-4" />
                          {item.time}
                        </div>
                        <div>
                          <h4 className="text-base font-medium text-slate-900">{item.title}</h4>
                          {item.speaker && <p className="text-sm text-slate-500">{item.speaker}</p>}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No schedule items added yet.</p>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                className="w-full justify-start bg-indigo-600 text-white hover:bg-indigo-700 border-0" 
                onClick={handleConsultAI}
                disabled={isConsulting}
              >
                <Sparkles className="mr-2 h-4 w-4" /> {isConsulting ? "Consulting AI..." : "Consult AI on Event"}
              </Button>
              <Link to={`/events/${event.id}/expenses`} className="block">
                <Button className="w-full justify-start" variant="outline">
                  <Wallet className="mr-2 h-4 w-4" /> Manage Expenses
                </Button>
              </Link>
              <Link to={`/ai/content?event=${event.id}`} className="block">
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="mr-2 h-4 w-4" /> Generate Poster
                </Button>
              </Link>
              <Button 
                className="w-full justify-start bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-0" 
                variant="outline"
                onClick={() => setShowQR(true)}
              >
                <QrCode className="mr-2 h-4 w-4" /> Registration QR Code
              </Button>
              <Button 
                className="w-full justify-start bg-amber-50 text-amber-700 hover:bg-amber-100 border-0" 
                variant="outline"
                onClick={handleSummarizeAI}
                disabled={isSummarizing}
              >
                <FileText className="mr-2 h-4 w-4" /> {isSummarizing ? "Summarizing..." : "AI Event Summarizer"}
              </Button>
              <Button 
                className="w-full justify-start bg-red-50 text-red-700 hover:bg-red-100 border-0" 
                variant="outline"
                onClick={handleDeleteEvent}
              >
                <Trash2 className="mr-2 h-4 w-4" /> Delete Event
              </Button>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Registrations ({registrations.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {registrations.length > 0 ? (
                <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
                  {registrations.map(reg => (
                    <div key={reg.id} className="p-3 bg-slate-50 rounded-lg text-sm">
                      <p className="font-medium text-slate-900">{reg.fullName}</p>
                      <p className="text-slate-500">{reg.regNumber} • {reg.instituteName}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No registrations yet.</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {aiSummary && (
        <Card className="border-amber-200 bg-amber-50/30">
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-amber-800 flex items-center gap-2">
              <FileText className="h-5 w-5" /> AI Event Summary & Financial Report
            </CardTitle>
            <Button variant="ghost" size="sm" onClick={() => setAiSummary("")} className="text-slate-500 hover:text-slate-700">
              <X className="h-4 w-4" />
            </Button>
          </CardHeader>
          <CardContent>
            <div className="prose prose-sm prose-slate max-w-none prose-headings:text-amber-900">
              <ReactMarkdown>{aiSummary}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}

      {showQR && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-sm">
            <CardHeader className="text-center pb-2">
              <CardTitle>Registration QR Code</CardTitle>
              <p className="text-sm text-slate-500">Scan to open registration form</p>
            </CardHeader>
            <CardContent className="flex flex-col items-center space-y-6 pt-4">
              <div className="w-64 h-64 bg-white rounded-xl flex items-center justify-center border border-slate-200 overflow-hidden">
                {qrCodeUrl ? (
                  <img src={qrCodeUrl} alt="Registration QR Code" className="w-full h-full object-contain" />
                ) : (
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                )}
              </div>
              <div className="flex flex-col gap-3 w-full">
                <Button className="w-full" onClick={handleShareQR}>
                  <Share2 className="mr-2 h-4 w-4" /> Share QR Code
                </Button>
                <a href={qrCodeUrl} download={`event-${event.id}-qr.png`} className="w-full">
                  <Button variant="outline" className="w-full">
                    <Download className="mr-2 h-4 w-4" /> Download Image
                  </Button>
                </a>
                <Button variant="ghost" className="w-full" onClick={() => setShowQR(false)}>Close</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
