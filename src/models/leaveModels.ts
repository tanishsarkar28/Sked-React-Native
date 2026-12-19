export interface LeaveBalance {
  dayTotal: number;
  dayAvailed: number;
  dayBalance: number;
  nightTotal: number;
  nightAvailed: number;
  nightBalance: number;
}

export interface LeaveRecord {
  leaveId: string;
  leaveType: string;
  applyDate: string;
  leaveDate: string;
  returnDate: string;
  status: string;
  checkOut: string;
  checkIn: string;
}

export interface LeaveProfile {
  uid: string;
  name: string;
  hostel: string;
  roomNo: string;
  authority: string;
  registeredMobile: string;
  homeAddress: string;
}

export interface GateActivation {
  gateName: string;
  status: string;
}

export interface HostelGatePass {
  universityTitle: string;
  passSubtitle: string;
  leaveType: string;
  leaveId: string;
  regNo: string;
  studentName: string;
  hostel: string;
  roomNo: string;
  applyDate: string;
  leaveDateTime: string;
  returnDateTime: string;
  reason: string;
  visitPlace: string;
  stayAddress: string;
  approvalAuthority: string;
  status: string;
  remarks: string;
  gates: GateActivation[];
}

export type LeaveTypeOption = 'Day Leave (Same Day)' | 'Day Extended' | 'Night Leave';
export type VisitPlaceOption = 'Home' | 'Local Guardian' | 'Other';

export const DEFAULT_LEAVE_BALANCE: LeaveBalance = {
  dayTotal: 0,
  dayAvailed: 0,
  dayBalance: 0,
  nightTotal: 0,
  nightAvailed: 0,
  nightBalance: 0,
};

export const DEFAULT_LEAVE_PROFILE: LeaveProfile = {
  uid: '',
  name: '',
  hostel: '',
  roomNo: '',
  authority: 'Warden',
  registeredMobile: '',
  homeAddress: '',
};

export const DEFAULT_GATE_PASS: HostelGatePass = {
  universityTitle: 'LOVELY PROFESSIONAL UNIVERSITY',
  passSubtitle: 'HOSTEL LEAVE GATE PASS',
  leaveType: '',
  leaveId: '',
  regNo: '',
  studentName: '',
  hostel: '',
  roomNo: '',
  applyDate: '',
  leaveDateTime: '',
  returnDateTime: '',
  reason: '',
  visitPlace: '',
  stayAddress: '',
  approvalAuthority: 'Warden',
  status: '',
  remarks: '',
  gates: [],
};
