import React, { createContext, useContext, useState, useEffect } from "react";
import { Event, Expense, ScheduleItem } from "./mockData";
import { auth, db, signInWithGoogle, logOut, handleFirestoreError, OperationType } from "./firebase";
import { onAuthStateChanged, User } from "firebase/auth";
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, updateDoc, getDoc } from "firebase/firestore";

type AppState = {
  events: Event[];
  expenses: Expense[];
  schedules: ScheduleItem[];
  user: User | null;
  isAuthReady: boolean;
};

type AppContextType = {
  state: AppState;
  addEvent: (event: Omit<Event, "userId" | "createdAt">) => Promise<void>;
  updateEvent: (event: Event) => Promise<void>;
  deleteEvent: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, "userId" | "createdAt">) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  addSchedule: (schedule: Omit<ScheduleItem, "userId" | "createdAt">) => Promise<void>;
  deleteSchedule: (id: string) => Promise<void>;
  checkInAttendee: (eventId: string) => Promise<void>;
  signIn: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>({
    events: [],
    expenses: [],
    schedules: [],
    user: null,
    isAuthReady: false,
  });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setState((s) => ({ ...s, user, isAuthReady: true }));
      
      if (user) {
        // Ensure user profile exists
        try {
          const userRef = doc(db, "users", user.uid);
          const userSnap = await getDoc(userRef);
          
          const userData: any = {
            uid: user.uid,
            email: user.email || "",
          };
          
          if (user.displayName) {
            userData.displayName = user.displayName;
          }

          if (!userSnap.exists()) {
            userData.createdAt = new Date().toISOString();
            await setDoc(userRef, userData);
          } else {
            await updateDoc(userRef, userData);
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
        }
      } else {
        setState((s) => ({ ...s, events: [], expenses: [], schedules: [] }));
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!state.isAuthReady || !state.user) return;

    const userId = state.user.uid;

    const unsubEvents = onSnapshot(
      query(collection(db, "events"), where("userId", "==", userId)),
      (snapshot) => {
        const events = snapshot.docs.map(doc => doc.data() as Event);
        setState((s) => ({ ...s, events }));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "events")
    );

    const unsubExpenses = onSnapshot(
      query(collection(db, "expenses"), where("userId", "==", userId)),
      (snapshot) => {
        const expenses = snapshot.docs.map(doc => doc.data() as Expense);
        setState((s) => ({ ...s, expenses }));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "expenses")
    );

    const unsubSchedules = onSnapshot(
      query(collection(db, "schedules"), where("userId", "==", userId)),
      (snapshot) => {
        const schedules = snapshot.docs.map(doc => doc.data() as ScheduleItem);
        setState((s) => ({ ...s, schedules }));
      },
      (error) => handleFirestoreError(error, OperationType.LIST, "schedules")
    );

    return () => {
      unsubEvents();
      unsubExpenses();
      unsubSchedules();
    };
  }, [state.user, state.isAuthReady]);

  const addEvent = async (eventData: Omit<Event, "userId" | "createdAt">) => {
    if (!state.user) return;
    try {
      const newEvent: Event = {
        ...eventData,
        userId: state.user.uid,
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, "events", newEvent.id), newEvent);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `events/${eventData.id}`);
    }
  };

  const updateEvent = async (event: Event) => {
    if (!state.user) return;
    try {
      await updateDoc(doc(db, "events", event.id), { ...event });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `events/${event.id}`);
    }
  };

  const deleteEvent = async (id: string) => {
    if (!state.user) return;
    try {
      await deleteDoc(doc(db, "events", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `events/${id}`);
    }
  };

  const addExpense = async (expenseData: Omit<Expense, "userId" | "createdAt">) => {
    if (!state.user) return;
    try {
      const newExpense: Expense = {
        ...expenseData,
        userId: state.user.uid,
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, "expenses", newExpense.id), newExpense);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `expenses/${expenseData.id}`);
    }
  };

  const deleteExpense = async (id: string) => {
    if (!state.user) return;
    try {
      await deleteDoc(doc(db, "expenses", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `expenses/${id}`);
    }
  };

  const addSchedule = async (scheduleData: Omit<ScheduleItem, "userId" | "createdAt">) => {
    if (!state.user) return;
    try {
      const newSchedule: ScheduleItem = {
        ...scheduleData,
        userId: state.user.uid,
        createdAt: new Date().toISOString()
      };
      await setDoc(doc(db, "schedules", newSchedule.id), newSchedule);
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `schedules/${scheduleData.id}`);
    }
  };

  const deleteSchedule = async (id: string) => {
    if (!state.user) return;
    try {
      await deleteDoc(doc(db, "schedules", id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `schedules/${id}`);
    }
  };

  const checkInAttendee = async (eventId: string) => {
    if (!state.user) return;
    const event = state.events.find(e => e.id === eventId);
    if (event) {
      try {
        await updateDoc(doc(db, "events", eventId), {
          attendees: event.attendees + 1
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.UPDATE, `events/${eventId}`);
      }
    }
  };

  return (
    <AppContext.Provider value={{ 
      state, 
      addEvent, 
      updateEvent,
      deleteEvent,
      addExpense, 
      deleteExpense, 
      addSchedule, 
      deleteSchedule, 
      checkInAttendee,
      signIn: signInWithGoogle,
      signOut: logOut
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useAppStore() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppStore must be used within an AppProvider");
  }
  return context;
}
