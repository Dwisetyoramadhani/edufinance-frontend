<script lang="ts">
	import { UsersPage } from '$features/admin/users';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>Kelola Akun Siswa &amp; Staff — EduFinance SMKN 4 Bojonegoro</title>
</svelte:head>

<UsersPage user={data.user} />
