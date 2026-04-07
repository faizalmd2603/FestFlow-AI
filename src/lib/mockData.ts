export type Event = {
  id: string;
  userId: string;
  name: string;
  date: string;
  theme: string;
  budget: number;
  attendees: number;
  description: string;
  status: "upcoming" | "ongoing" | "completed";
  createdAt: string;
};

export type ExpenseCategory = "Venue" | "Food" | "Printing" | "Marketing" | "Prizes" | "Others";

export type Expense = {
  id: string;
  userId: string;
  eventId: string;
  amount: number;
  category: ExpenseCategory;
  description: string;
  date: string;
  createdAt: string;
};

export type ScheduleItem = {
  id: string;
  userId: string;
  eventId: string;
  time: string;
  title: string;
  speaker?: string;
  createdAt: string;
};

export type Registration = {
  id: string;
  eventId: string;
  fullName: string;
  regNumber: string;
  instituteName: string;
  email: string;
  phone: string;
  parentPhone: string;
  createdAt: string;
};

export const initialEvents: Event[] = [];

export const initialExpenses: Expense[] = [];

export const initialSchedules: ScheduleItem[] = [];
