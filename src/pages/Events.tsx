import React, { useState } from "react";
import { useAppStore } from "../lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input, Label, Textarea } from "../components/ui/Input";
import { Badge } from "../components/ui/Badge";
import { formatDate, formatCurrency } from "../lib/utils";
import { Link } from "react-router-dom";
import { Calendar, MapPin, Users } from "lucide-react";

export function Events() {
  const { state, addEvent } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateEvent = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    addEvent({
      id: `evt-${Date.now()}`,
      name: formData.get("name") as string,
      date: formData.get("date") as string,
      theme: formData.get("theme") as string,
      budget: Number(formData.get("budget")),
      attendees: 0,
      description: formData.get("description") as string,
      status: "upcoming",
    });
    
    setIsModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Events</h1>
          <p className="text-slate-500 mt-1">Manage all your college events in one place.</p>
        </div>
        <Button onClick={() => setIsModalOpen(true)}>Create New Event</Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {state.events.map((event) => (
          <Card key={event.id} className="flex flex-col">
            <CardHeader className="pb-4">
              <div className="flex justify-between items-start mb-2">
                <Badge variant={event.status === "upcoming" ? "default" : "success"}>
                  {event.status.charAt(0).toUpperCase() + event.status.slice(1)}
                </Badge>
              </div>
              <CardTitle className="text-xl">{event.name}</CardTitle>
              <p className="text-sm text-slate-500 line-clamp-2 mt-2">{event.description}</p>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col justify-between">
              <div className="space-y-3 mb-6">
                <div className="flex items-center text-sm text-slate-600">
                  <Calendar className="mr-2 h-4 w-4 text-slate-400" />
                  {formatDate(event.date)}
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <Users className="mr-2 h-4 w-4 text-slate-400" />
                  {event.attendees} Registered
                </div>
                <div className="flex items-center text-sm text-slate-600">
                  <MapPin className="mr-2 h-4 w-4 text-slate-400" />
                  Budget: {formatCurrency(event.budget)}
                </div>
              </div>
              <Link to={`/events/${event.id}`} className="mt-auto">
                <Button variant="outline" className="w-full">Manage Event</Button>
              </Link>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Simple Modal Implementation */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Create New Event</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleCreateEvent} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Event Name</Label>
                  <Input id="name" name="name" required placeholder="e.g. TechSymposium 2026" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" required />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="budget">Budget (INR)</Label>
                    <Input id="budget" name="budget" type="number" required placeholder="e.g. 50000" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="theme">Theme</Label>
                  <Input id="theme" name="theme" required placeholder="e.g. AI & Future" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea id="description" name="description" required placeholder="Brief description of the event..." />
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit">Create Event</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
