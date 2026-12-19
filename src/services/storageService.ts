import AsyncStorage from '@react-native-async-storage/async-storage';
import { ClassEntry } from '../models/classEntry';
import { ExamItem } from '../models/examItem';
import {
  DEFAULT_GATE_PASS,
  DEFAULT_LEAVE_BALANCE,
  DEFAULT_LEAVE_PROFILE,
  HostelGatePass,
  LeaveBalance,
  LeaveProfile,
  LeaveRecord,
} from '../models/leaveModels';
import {
  DEMO_GATE_PASS,
  DEMO_LEAVE_BALANCE,
  DEMO_LEAVE_PROFILE,
  DEMO_LEAVE_RECORDS,
  DEMO_TIMETABLE,
  DEMO_USER_ID,
  getDemoExams,
} from '../data/demoData';

const KEYS = {
  USER_ID: 'sked_user_id',
  TIMETABLE: 'sked_timetable_cache',
  EXAMS: 'sked_exams_cache',
  LEAVE_BALANCE: 'sked_leave_balance',
  LEAVE_PROFILE: 'sked_leave_profile',
  LEAVE_RECORDS: 'sked_leave_records',
  GATE_PASS: 'sked_gate_pass',
  LAST_SYNC: 'sked_last_sync_ts',
  BIOMETRIC_LOCK: 'sked_biometric_lock',
} as const;

export const StorageService = {
  async getUserId(): Promise<string> {
    return (await AsyncStorage.getItem(KEYS.USER_ID)) ?? '';
  },

  async setUserId(userId: string): Promise<void> {
    await AsyncStorage.setItem(KEYS.USER_ID, userId);
  },

  async getTimetable(): Promise<ClassEntry[]> {
    const raw = await AsyncStorage.getItem(KEYS.TIMETABLE);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as ClassEntry[];
    } catch {
      return [];
    }
  },

  async saveTimetable(entries: ClassEntry[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.TIMETABLE, JSON.stringify(entries));
  },

  async getExams(): Promise<ExamItem[]> {
    const raw = await AsyncStorage.getItem(KEYS.EXAMS);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as ExamItem[];
    } catch {
      return [];
    }
  },

  async saveExams(exams: ExamItem[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.EXAMS, JSON.stringify(exams));
  },

  async getLeaveBalance(): Promise<LeaveBalance> {
    const raw = await AsyncStorage.getItem(KEYS.LEAVE_BALANCE);
    if (!raw) return DEFAULT_LEAVE_BALANCE;
    try {
      return JSON.parse(raw) as LeaveBalance;
    } catch {
      return DEFAULT_LEAVE_BALANCE;
    }
  },

  async saveLeaveBalance(balance: LeaveBalance): Promise<void> {
    await AsyncStorage.setItem(KEYS.LEAVE_BALANCE, JSON.stringify(balance));
  },

  async getLeaveProfile(): Promise<LeaveProfile> {
    const raw = await AsyncStorage.getItem(KEYS.LEAVE_PROFILE);
    if (!raw) return DEFAULT_LEAVE_PROFILE;
    try {
      return JSON.parse(raw) as LeaveProfile;
    } catch {
      return DEFAULT_LEAVE_PROFILE;
    }
  },

  async saveLeaveProfile(profile: LeaveProfile): Promise<void> {
    await AsyncStorage.setItem(KEYS.LEAVE_PROFILE, JSON.stringify(profile));
  },

  async getLeaveRecords(): Promise<LeaveRecord[]> {
    const raw = await AsyncStorage.getItem(KEYS.LEAVE_RECORDS);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as LeaveRecord[];
    } catch {
      return [];
    }
  },

  async saveLeaveRecords(records: LeaveRecord[]): Promise<void> {
    await AsyncStorage.setItem(KEYS.LEAVE_RECORDS, JSON.stringify(records));
  },

  async getGatePass(): Promise<HostelGatePass> {
    const raw = await AsyncStorage.getItem(KEYS.GATE_PASS);
    if (!raw) return DEFAULT_GATE_PASS;
    try {
      return JSON.parse(raw) as HostelGatePass;
    } catch {
      return DEFAULT_GATE_PASS;
    }
  },

  async saveGatePass(pass: HostelGatePass): Promise<void> {
    await AsyncStorage.setItem(KEYS.GATE_PASS, JSON.stringify(pass));
  },

  async getLastSyncTimestamp(): Promise<number> {
    const raw = await AsyncStorage.getItem(KEYS.LAST_SYNC);
    return raw ? parseInt(raw, 10) || 0 : 0;
  },

  async setLastSyncTimestamp(ts: number): Promise<void> {
    await AsyncStorage.setItem(KEYS.LAST_SYNC, String(ts));
  },

  async seedDemoData(userId = DEMO_USER_ID): Promise<void> {
    await Promise.all([
      AsyncStorage.setItem(KEYS.USER_ID, userId),
      AsyncStorage.setItem(KEYS.TIMETABLE, JSON.stringify(DEMO_TIMETABLE)),
      AsyncStorage.setItem(KEYS.EXAMS, JSON.stringify(getDemoExams())),
      AsyncStorage.setItem(KEYS.LEAVE_BALANCE, JSON.stringify(DEMO_LEAVE_BALANCE)),
      AsyncStorage.setItem(KEYS.LEAVE_PROFILE, JSON.stringify({ ...DEMO_LEAVE_PROFILE, uid: userId })),
      AsyncStorage.setItem(KEYS.LEAVE_RECORDS, JSON.stringify(DEMO_LEAVE_RECORDS)),
      AsyncStorage.setItem(KEYS.GATE_PASS, JSON.stringify({ ...DEMO_GATE_PASS, regNo: userId })),
      AsyncStorage.setItem(KEYS.LAST_SYNC, String(Date.now())),
    ]);
  },

  async clearAll(): Promise<void> {
    await AsyncStorage.multiRemove(Object.values(KEYS));
  },
};
