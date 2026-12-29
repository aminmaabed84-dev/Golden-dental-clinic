import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
  type Timestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { OperationType, db, handleFirestoreError } from './firebase';

// Validation constraints synchronized verbatim with firebase-blueprint.json
export const VALIDATION = {
  idPattern: /^GDC-[0-9]{4,10}$/,
  phonePattern: /^0[567][0-9]{8}$/,
  datePattern: /^\d{4}-\d{2}-\d{2}$/,
  timePattern: /^\d{2}:\d{2}$/,
  slotKeyPattern: /^\d{4}-\d{2}-\d{2}_\d{2}-\d{2}$/,
  nameMin: 2,
  nameMax: 100,
  serviceTitleMax: 120,
  notesMax: 400,
  clinicNoteMax: 400,
};

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';

export interface CloudBookedSlot {
  slotKey: string;
  date: string;
  time: string;
  status: 'booked' | 'blocked';
  appointmentId: string;
}

export interface CloudAppointment {
  id: string;
  userId: string;
  userEmail: string;
  patientName: string;
  patientPhone: string;
  serviceId: string;
  serviceTitle: string;
  date: string;
  time: string;
  slotKey: string;
  isEmergency: boolean;
  notes: string;
  clinicNote: string;
  status: AppointmentStatus;
  createdAt: Timestamp | null;
  updatedAt: Timestamp | null;
}

export const CLINIC_TIME_SLOTS = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '13:30',
  '14:00',
  '14:30',
  '15:00',
  '15:30',
  '16:00',
  '16:30',
  '17:00',
  '18:00',
  '19:00',
  '20:00',
] as const;

export const EMERGENCY_FALLBACK_TIME = '00:00';

export function makeSlotKey(date: string, time: string): string {
  return `${date}_${time.replace(':', '-')}`;
}

export function generateAppointmentId(): string {
  const randomDigits = Math.floor(10000000 + Math.random() * 89999999);
  return `GDC-${randomDigits}`;
}

export function getTodayIso(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getNextDays(count = 7): { iso: string; dayNum: number; weekdayIndex: number; monthIndex: number }[] {
  const days: { iso: string; dayNum: number; weekdayIndex: number; monthIndex: number }[] = [];
  const base = new Date();
  for (let i = 0; i < count; i++) {
    const dt = new Date(base);
    dt.setDate(base.getDate() + i);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    const d = String(dt.getDate()).padStart(2, '0');
    days.push({
      iso: `${y}-${m}-${d}`,
      dayNum: dt.getDate(),
      weekdayIndex: dt.getDay(),
      monthIndex: dt.getMonth(),
    });
  }
  return days;
}

export async function checkIsAdminUser(user: User | null): Promise<boolean> {
  if (!user || !user.emailVerified) return false;
  try {
    // Force-refresh token so server-issued email_verified claim is authoritative
    const tokenResult = await user.getIdTokenResult(true);
    if (tokenResult.claims.email_verified !== true) return false;

    // Verify directly against Firestore server-side security rules (never trust client email checks alone):
    // An unscoped list query on /appointments is permitted ONLY when server-side isAdmin() evaluates to true.
    await getDocs(query(collection(db, 'appointments'), limit(1)));
    return true;
  } catch {
    return false;
  }
}

export async function fetchBookedSlotsForDate(date: string): Promise<Record<string, CloudBookedSlot>> {
  if (!VALIDATION.datePattern.test(date)) return {};
  const path = 'bookedSlots';
  try {
    const q = query(collection(db, path), where('date', '==', date), limit(40));
    const snap = await getDocs(q);
    const map: Record<string, CloudBookedSlot> = {};
    snap.forEach((d) => {
      const data = d.data() as CloudBookedSlot;
      map[data.time] = data;
    });
    return map;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchPatientAppointments(uid: string): Promise<CloudAppointment[]> {
  const path = 'appointments';
  try {
    const q = query(
      collection(db, path),
      where('userId', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CloudAppointment);
  } catch (error) {
    // Fallback without orderBy if composite index is not created yet
    try {
      const fallbackQ = query(collection(db, path), where('userId', '==', uid), limit(30));
      const snap = await getDocs(fallbackQ);
      const items = snap.docs.map((d) => d.data() as CloudAppointment);
      items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
      return items;
    } catch (innerError) {
      handleFirestoreError(innerError, OperationType.LIST, path);
    }
  }
}

export async function fetchAllAppointmentsForAdmin(): Promise<CloudAppointment[]> {
  const path = 'appointments';
  try {
    const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data() as CloudAppointment);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function createAppointmentAtomic(params: {
  user: User;
  patientName: string;
  patientPhone: string;
  serviceId: string;
  serviceTitle: string;
  date: string;
  time: string;
  isEmergency: boolean;
  notes: string;
}): Promise<CloudAppointment> {
  const appointmentId = generateAppointmentId();
  const safeTime = params.isEmergency ? EMERGENCY_FALLBACK_TIME : params.time;
  const slotKey = makeSlotKey(params.date, safeTime);
  const safeName = params.patientName.trim().slice(0, VALIDATION.nameMax);
  const safePhone = params.patientPhone.replace(/\D/g, '').slice(0, 10);
  const safeServiceTitle = params.serviceTitle.trim().slice(0, VALIDATION.serviceTitleMax);
  const safeNotes = params.notes.trim().slice(0, VALIDATION.notesMax);

  const batch = writeBatch(db);
  const appointmentRef = doc(db, 'appointments', appointmentId);

  const payload = {
    id: appointmentId,
    userId: params.user.uid,
    userEmail: params.user.email || '',
    patientName: safeName,
    patientPhone: safePhone,
    serviceId: params.serviceId,
    serviceTitle: safeServiceTitle,
    date: params.date,
    time: safeTime,
    slotKey,
    isEmergency: params.isEmergency,
    notes: safeNotes,
    clinicNote: '',
    status: 'pending' as AppointmentStatus,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  batch.set(appointmentRef, payload);

  if (!params.isEmergency) {
    const slotRef = doc(db, 'bookedSlots', slotKey);
    batch.set(slotRef, {
      slotKey,
      date: params.date,
      time: safeTime,
      status: 'booked',
      appointmentId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
    return {
      ...payload,
      createdAt: null,
      updatedAt: null,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `appointments/${appointmentId}`);
  }
}

export async function cancelAppointmentAtomic(appointment: CloudAppointment): Promise<void> {
  const batch = writeBatch(db);
  const appointmentRef = doc(db, 'appointments', appointment.id);
  batch.update(appointmentRef, {
    status: 'cancelled',
    updatedAt: serverTimestamp(),
  });

  if (!appointment.isEmergency) {
    const slotRef = doc(db, 'bookedSlots', appointment.slotKey);
    batch.delete(slotRef);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export async function adminUpdateAppointment(
  appointment: CloudAppointment,
  status: AppointmentStatus,
  clinicNote: string
): Promise<void> {
  const safeNote = clinicNote.trim().slice(0, VALIDATION.clinicNoteMax);
  const batch = writeBatch(db);
  const appointmentRef = doc(db, 'appointments', appointment.id);

  batch.update(appointmentRef, {
    status,
    clinicNote: safeNote,
    updatedAt: serverTimestamp(),
  });

  if (!appointment.isEmergency && status === 'cancelled') {
    const slotRef = doc(db, 'bookedSlots', appointment.slotKey);
    batch.delete(slotRef);
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export function subscribeAllAppointmentsForAdmin(
  onData: (items: CloudAppointment[]) => void,
  onError: (error: unknown) => void
): Unsubscribe {
  const path = 'appointments';
  let activeUnsub: Unsubscribe | null = null;
  let cancelled = false;

  const q = query(collection(db, path), orderBy('createdAt', 'desc'), limit(200));
  activeUnsub = onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => d.data() as CloudAppointment);
      onData(items);
    },
    (error) => {
      // Fallback if index is missing: subscribe without orderBy and sort in memory
      if (cancelled) return;
      const errCode = (error as { code?: string })?.code;
      if (errCode === 'failed-precondition') {
        const fallbackQ = query(collection(db, path), limit(200));
        activeUnsub = onSnapshot(
          fallbackQ,
          (snap) => {
            const items = snap.docs.map((d) => d.data() as CloudAppointment);
            items.sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
            onData(items);
          },
          (innerError) => {
            onError(innerError);
          }
        );
        return;
      }
      onError(error);
    }
  );

  return () => {
    cancelled = true;
    if (activeUnsub) activeUnsub();
  };
}

export function subscribeBookedSlotsForDate(
  date: string,
  onData: (map: Record<string, CloudBookedSlot>) => void,
  onError: (error: unknown) => void
): Unsubscribe {
  if (!VALIDATION.datePattern.test(date)) {
    onData({});
    return () => {};
  }
  const q = query(collection(db, 'bookedSlots'), where('date', '==', date), limit(40));
  return onSnapshot(
    q,
    (snap) => {
      const map: Record<string, CloudBookedSlot> = {};
      snap.forEach((d) => {
        const data = d.data() as CloudBookedSlot;
        map[data.time] = data;
      });
      onData(map);
    },
    (error) => {
      onError(error);
    }
  );
}

export async function adminRescheduleAppointment(
  appointment: CloudAppointment,
  newDate: string,
  newTime: string,
  newStatus: AppointmentStatus,
  clinicNote: string
): Promise<void> {
  if (!VALIDATION.datePattern.test(newDate)) {
    throw new Error('Invalid date format.');
  }
  const safeTime = appointment.isEmergency && newTime === EMERGENCY_FALLBACK_TIME
    ? EMERGENCY_FALLBACK_TIME
    : newTime;
  if (!VALIDATION.timePattern.test(safeTime)) {
    throw new Error('Invalid time format.');
  }

  const nextIsEmergency = safeTime === EMERGENCY_FALLBACK_TIME ? appointment.isEmergency : false;
  const newSlotKey = makeSlotKey(newDate, safeTime);
  const safeNote = clinicNote.trim().slice(0, VALIDATION.clinicNoteMax);

  const batch = writeBatch(db);
  const appointmentRef = doc(db, 'appointments', appointment.id);

  batch.update(appointmentRef, {
    date: newDate,
    time: safeTime,
    slotKey: newSlotKey,
    isEmergency: nextIsEmergency,
    status: newStatus,
    clinicNote: safeNote,
    updatedAt: serverTimestamp(),
  });

  const oldSlotChanged = appointment.slotKey !== newSlotKey;

  // Release old booked slot lock if moving to a different slot or cancelling
  if (!appointment.isEmergency && (oldSlotChanged || newStatus === 'cancelled')) {
    batch.delete(doc(db, 'bookedSlots', appointment.slotKey));
  }

  // Reserve new slot lock if not emergency and not cancelled
  if (!nextIsEmergency && newStatus !== 'cancelled' && (oldSlotChanged || appointment.status === 'cancelled')) {
    batch.set(doc(db, 'bookedSlots', newSlotKey), {
      slotKey: newSlotKey,
      date: newDate,
      time: safeTime,
      status: 'booked',
      appointmentId: appointment.id,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `appointments/${appointment.id}`);
  }
}

export async function adminDeleteAppointment(appointment: CloudAppointment): Promise<void> {
  const batch = writeBatch(db);
  batch.delete(doc(db, 'appointments', appointment.id));
  if (!appointment.isEmergency && appointment.status !== 'cancelled') {
    batch.delete(doc(db, 'bookedSlots', appointment.slotKey));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `appointments/${appointment.id}`);
  }
}

export async function adminBlockSlot(date: string, time: string): Promise<void> {
  const slotKey = makeSlotKey(date, time);
  const path = `bookedSlots/${slotKey}`;
  try {
    await setDoc(doc(db, 'bookedSlots', slotKey), {
      slotKey,
      date,
      time,
      status: 'blocked',
      appointmentId: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function adminUnblockSlot(date: string, time: string): Promise<void> {
  const slotKey = makeSlotKey(date, time);
  const path = `bookedSlots/${slotKey}`;
  try {
    await deleteDoc(doc(db, 'bookedSlots', slotKey));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
