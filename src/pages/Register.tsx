import React, { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input, Label } from "../components/ui/Input";
import { db } from "../lib/firebase";
import { doc, getDoc, collection, setDoc } from "firebase/firestore";
import { Event } from "../lib/mockData";
import { Sparkles, CheckCircle2 } from "lucide-react";

export function Register() {
  const { id } = useParams<{ id: string }>();
  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, "events", id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setEvent(docSnap.data() as Event);
        }
      } catch (error) {
        console.error("Error fetching event:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!id) return;
    setSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const newDocRef = doc(collection(db, "registrations"));
    const registrationData = {
      id: newDocRef.id,
      eventId: id,
      fullName: formData.get("fullName") as string,
      regNumber: formData.get("regNumber") as string,
      instituteName: formData.get("instituteName") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      parentPhone: formData.get("parentPhone") as string,
      createdAt: new Date().toISOString()
    };

    try {
      await setDoc(newDocRef, registrationData);
      setSuccess(true);
    } catch (error) {
      console.error("Error submitting registration:", error);
      alert("Failed to submit registration. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-slate-900">Event Not Found</h1>
          <p className="text-slate-500 mt-2">The event you are looking for does not exist or has been deleted.</p>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
        <Card className="w-full max-w-md text-center py-8">
          <CardContent className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Registration Successful!</h2>
            <p className="text-slate-500">You have successfully registered for {event.name}.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-indigo-600 text-white mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h2 className="text-3xl font-extrabold text-slate-900">{event.name}</h2>
          <p className="mt-2 text-sm text-slate-500">{event.theme}</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Registration Form</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" name="fullName" required placeholder="John Doe" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="regNumber">Institutional Registration Number</Label>
                <Input id="regNumber" name="regNumber" required placeholder="e.g. 21BCE1234" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="instituteName">Institute/University Name</Label>
                <Input id="instituteName" name="instituteName" required placeholder="ABC University" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" required placeholder="john@example.com" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" name="phone" type="tel" required placeholder="+91 9876543210" />
              </div>
              <div className="space-y-2">
                <Label htmlFor="parentPhone">Parent's Phone Number</Label>
                <Input id="parentPhone" name="parentPhone" type="tel" required placeholder="+91 9876543211" />
              </div>
              <Button type="submit" className="w-full mt-6" disabled={submitting}>
                {submitting ? "Submitting..." : "Register Now"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
