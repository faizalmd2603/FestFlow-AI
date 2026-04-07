import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { useAppStore } from "../lib/store";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Input, Label } from "../components/ui/Input";
import { formatCurrency, formatDate } from "../lib/utils";
import { ArrowLeft, Plus, Trash2, Sparkles, X } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { analyzeBudget } from "../lib/ai";
import ReactMarkdown from "react-markdown";

const CATEGORIES = ["Venue", "Food", "Printing", "Marketing", "Prizes", "Others"];
const COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export function Expenses() {
  const { id } = useParams<{ id: string }>();
  const { state, addExpense, deleteExpense } = useAppStore();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const event = state.events.find((e) => e.id === id);
  const expenses = state.expenses.filter((e) => e.eventId === id);

  if (!event) return <div className="p-8">Event not found.</div>;

  const totalSpent = expenses.reduce((acc, curr) => acc + curr.amount, 0);
  const remainingBudget = event.budget - totalSpent;
  const percentUsed = Math.min(100, (totalSpent / event.budget) * 100);

  // Prepare chart data
  const categoryData = CATEGORIES.map(cat => {
    const amount = expenses.filter(e => e.category === cat).reduce((sum, e) => sum + e.amount, 0);
    return { name: cat, value: amount };
  }).filter(item => item.value > 0);

  const handleAddExpense = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    
    addExpense({
      id: `exp-${Date.now()}`,
      eventId: event.id,
      amount: Number(formData.get("amount")),
      category: formData.get("category") as any,
      description: formData.get("description") as string,
      date: formData.get("date") as string,
    });
    
    setIsModalOpen(false);
  };

  const handleAnalyzeBudget = async () => {
    setIsAnalyzing(true);
    const analysis = await analyzeBudget(event, expenses);
    setAiAnalysis(analysis);
    setIsAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to={`/events/${event.id}`}>
          <Button variant="ghost" size="sm" className="p-2">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </Link>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">Expense Tracker</h1>
          <p className="text-slate-500 mt-1">{event.name}</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Budget Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-slate-500">Budget Usage</span>
              <span className="text-sm font-medium text-slate-900">{percentUsed.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-4 mb-6 overflow-hidden">
              <div 
                className={`h-4 rounded-full ${percentUsed > 90 ? 'bg-red-500' : percentUsed > 75 ? 'bg-amber-500' : 'bg-indigo-600'}`}
                style={{ width: `${percentUsed}%` }}
              ></div>
            </div>
            
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-xs font-medium text-slate-500 uppercase mb-1">Total Budget</div>
                <div className="text-lg font-bold text-slate-900">{formatCurrency(event.budget)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-xs font-medium text-slate-500 uppercase mb-1">Total Spent</div>
                <div className="text-lg font-bold text-indigo-600">{formatCurrency(totalSpent)}</div>
              </div>
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                <div className="text-xs font-medium text-slate-500 uppercase mb-1">Remaining</div>
                <div className={`text-lg font-bold ${remainingBudget < 0 ? 'text-red-600' : 'text-emerald-600'}`}>
                  {formatCurrency(remainingBudget)}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Category Breakdown</CardTitle>
          </CardHeader>
          <CardContent className="h-[200px]">
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={categoryData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: number) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">No expenses yet</div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <CardTitle>Expense History</CardTitle>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" onClick={handleAnalyzeBudget} disabled={isAnalyzing || expenses.length === 0} className="text-indigo-600 border-indigo-200 bg-indigo-50 hover:bg-indigo-100">
              <Sparkles className="mr-2 h-4 w-4" /> {isAnalyzing ? "Analyzing..." : "AI Budget Analysis"}
            </Button>
            <Button size="sm" onClick={() => setIsModalOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add Expense
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {aiAnalysis && (
            <div className="mb-6 bg-indigo-50/50 border border-indigo-100 rounded-xl p-6 relative">
              <Button variant="ghost" size="sm" className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 p-1 h-auto" onClick={() => setAiAnalysis("")}>
                <X className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-2 mb-3 text-indigo-700 font-semibold">
                <Sparkles className="h-5 w-5" /> AI Budget Insights
              </div>
              <div className="prose prose-sm prose-slate max-w-none prose-headings:text-indigo-900">
                <ReactMarkdown>{aiAnalysis}</ReactMarkdown>
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50">
                <tr>
                  <th className="px-4 py-3 rounded-tl-lg">Date</th>
                  <th className="px-4 py-3">Description</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3 text-right">Amount</th>
                  <th className="px-4 py-3 rounded-tr-lg"></th>
                </tr>
              </thead>
              <tbody>
                {expenses.length > 0 ? (
                  expenses.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((expense) => (
                    <tr key={expense.id} className="border-b border-slate-100 last:border-0">
                      <td className="px-4 py-3 font-medium text-slate-900">{formatDate(expense.date)}</td>
                      <td className="px-4 py-3">{expense.description}</td>
                      <td className="px-4 py-3">
                        <span className="bg-slate-100 text-slate-700 px-2 py-1 rounded-md text-xs font-medium">
                          {expense.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right font-medium">{formatCurrency(expense.amount)}</td>
                      <td className="px-4 py-3 text-right">
                        <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={() => deleteExpense(expense.id)}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-slate-500">No expenses recorded yet.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <Card className="w-full max-w-md">
            <CardHeader>
              <CardTitle>Add New Expense</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleAddExpense} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Input id="description" name="description" required placeholder="e.g. Stage Decoration" />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="amount">Amount (INR)</Label>
                    <Input id="amount" name="amount" type="number" required placeholder="e.g. 5000" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">Date</Label>
                    <Input id="date" name="date" type="date" required defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="category">Category</Label>
                  <select 
                    id="category" 
                    name="category" 
                    required
                    className="flex h-10 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="flex justify-end gap-3 pt-4">
                  <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
                  <Button type="submit">Add Expense</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
