import React from "react";
import { useAppStore } from "../lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Calendar, Users, Wallet, TrendingUp } from "lucide-react";
import { formatCurrency, formatDate } from "../lib/utils";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/Button";

export function Dashboard() {
  const { state } = useAppStore();

  const totalEvents = state.events.length;
  const totalAttendees = state.events.reduce((acc, curr) => acc + curr.attendees, 0);
  const totalBudget = state.events.reduce((acc, curr) => acc + curr.budget, 0);
  const totalExpenses = state.expenses.reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Welcome back! Here's an overview of your college events.</p>
        </div>
        <Link to="/events">
          <Button>Create New Event</Button>
        </Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Events</CardTitle>
            <Calendar className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEvents}</div>
            <p className="text-xs text-slate-500 mt-1">Active and upcoming</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Attendees</CardTitle>
            <Users className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAttendees}</div>
            <p className="text-xs text-slate-500 mt-1">Across all events</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Budget</CardTitle>
            <Wallet className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(totalBudget)}</div>
            <p className="text-xs text-slate-500 mt-1">Allocated funds</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-slate-500">Total Expenses</CardTitle>
            <TrendingUp className="h-4 w-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-indigo-600">{formatCurrency(totalExpenses)}</div>
            <p className="text-xs text-slate-500 mt-1">
              {((totalExpenses / totalBudget) * 100).toFixed(1)}% of budget used
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Events</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {state.events.slice(0, 3).map((event) => (
                <div key={event.id} className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                  <div>
                    <p className="font-medium text-slate-900">{event.name}</p>
                    <p className="text-sm text-slate-500">{formatDate(event.date)}</p>
                  </div>
                  <Link to={`/events/${event.id}`}>
                    <Button variant="outline" size="sm">View</Button>
                  </Link>
                </div>
              ))}
              {state.events.length === 0 && <p className="text-sm text-slate-500">No upcoming events.</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Expenses</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {state.expenses.slice(0, 4).map((expense) => {
                const event = state.events.find(e => e.id === expense.eventId);
                return (
                  <div key={expense.id} className="flex items-center justify-between border-b border-slate-100 pb-4 last:border-0 last:pb-0">
                    <div>
                      <p className="font-medium text-slate-900">{expense.description}</p>
                      <p className="text-sm text-slate-500">{event?.name} • {expense.category}</p>
                    </div>
                    <div className="font-medium text-slate-900">{formatCurrency(expense.amount)}</div>
                  </div>
                );
              })}
              {state.expenses.length === 0 && <p className="text-sm text-slate-500">No recent expenses.</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
