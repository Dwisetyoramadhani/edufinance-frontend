export { default as UserTable } from './components/UserTable.svelte';
export { default as StaffAccountModal } from './components/StaffAccountModal.svelte';
export { default as StudentAccountModal } from './components/StudentAccountModal.svelte';
export {
	getInitials,
	getMajorName,
	MAJOR_OPTIONS,
	STAFF_ACCOUNTS_MOCK,
	STAFF_POSITIONS,
	STUDENT_ACCOUNTS_MOCK,
	STUDENT_GRADES
} from './api/users.mock';
export type * from './types/user.type';
