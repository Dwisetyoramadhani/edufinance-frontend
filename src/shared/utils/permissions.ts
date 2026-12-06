import type { UserRole } from '$shared/types/role.type';

export function canRecordPayment(role: UserRole): boolean {
	return role === 'admin';
}

export function canExportReports(role: UserRole): boolean {
	return role === 'admin' || role === 'kepala_sekolah';
}

export function canApproveBudget(role: UserRole): boolean {
	return role === 'kepala_sekolah';
}

export function canRecordCashTransaction(role: UserRole): boolean {
	return role === 'admin';
}

export function canProposeBudget(role: UserRole): boolean {
	return role === 'admin';
}

export function canRecordExpenseRealization(role: UserRole): boolean {
	return role === 'admin';
}
