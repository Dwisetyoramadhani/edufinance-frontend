export type AccountStatus = 'active' | 'inactive';

export type StaffPosition =
	| 'Kepala Sekolah'
	| 'Bendahara Sekolah'
	| 'Operator Keuangan'
	| 'Wakil Kepala Sekolah'
	| 'Staff Tata Usaha';

export type StudentGrade = 'Kelas X' | 'Kelas XI' | 'Kelas XII';

export type MajorCode = 'TKJ' | 'RPL' | 'AKL' | 'TKR' | 'DKV';

export interface StaffAccount {
	id: number;
	fullName: string;
	initials: string;
	position: StaffPosition;
	nip: string;
	status: AccountStatus;
}

export interface StudentAccount {
	id: number;
	fullName: string;
	initials: string;
	nisn: string;
	grade: StudentGrade;
	majorCode: MajorCode;
	majorName: string;
	status: AccountStatus;
}

export interface StaffAccountPayload {
	fullName: string;
	position: StaffPosition;
	nip: string;
	initialPassword: string;
	status: AccountStatus;
}

export interface StudentAccountPayload {
	fullName: string;
	nisn: string;
	grade: StudentGrade;
	majorCode: MajorCode;
	initialPassword: string;
	status: AccountStatus;
}
