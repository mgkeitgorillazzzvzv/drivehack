import type { Actions, PageServerLoad } from './$types';
import { db } from '$lib/server/db';
import { registration } from '$lib/server/db/schema';
import { fail } from '@sveltejs/kit';

async function getCurrentParticipantsCount(): Promise<number> {
	const registrations = await db.select({ membersFio: registration.membersFio }).from(registration);
	
	let totalCount = 0;
	for (const reg of registrations) {
		const members = reg.membersFio
			.split(',')
			.map(name => name.trim())
			.filter(name => name.length > 0);
		totalCount += members.length;
	}
	
	return totalCount;
}

export const actions = {
	default: async ({ request }) => {
		const formData = await request.formData();
		const data = {
			leaderFio: String(formData.get('leaderFio') ?? ''),
			phone: String(formData.get('phone') ?? ''),
			email: String(formData.get('email') ?? ''),
			teamName: String(formData.get('teamName') ?? ''),
			membersFio: String(formData.get('membersFio') ?? ''),
			organization: String(formData.get('organization') ?? '')
		};

		const membersArray = data.membersFio
			.split(',')
			.map(name => name.trim())
			.filter(name => name.length > 0);

		if (membersArray.length < 3 || membersArray.length > 5) {
			return fail(400, { 
				error: 'В команде должно быть от 3 до 5 участников',
				...data
			});
		}

		const currentTotal = await getCurrentParticipantsCount();
		const newTotal = currentTotal + membersArray.length;

		if (newTotal > 90) {
			return fail(400, { 
				error: `Превышен лимит участников. Сейчас зарегистрировано ${currentTotal}, можно добавить еще ${90 - currentTotal}`,
				...data
			});
		}

		const remainingSlots = 90 - currentTotal;
		if (remainingSlots < 3) {
			return fail(400, { 
				error: `Осталось ${remainingSlots} мест, что недостаточно для формирования команды (минимум 3 человека). Регистрация закрыта.`,
				...data
			});
		}
		if (remainingSlots < 5 && membersArray.length !== remainingSlots) {
			return fail(400, { 
				error: `Осталось ${remainingSlots} мест. Последняя команда должна содержать ровно ${remainingSlots} участников`,
				...data
			});
		}

		try {
			const [insertedRegistration] = await db.insert(registration).values({
				leaderFio: data.leaderFio,
				phone: data.phone,
				email: data.email,
				teamName: data.teamName,
				membersFio: data.membersFio,
				organization: data.organization
			}).returning({ id: registration.id });


			return { success: true };
		} catch (error) {
			console.error('Database error:', error);
			return fail(500, { 
				error: 'Ошибка при сохранении данных. Попробуйте еще раз.',
				...data
			});
		}
	}
} satisfies Actions;

export const load: PageServerLoad = async () => {
	const currentParticipants = await getCurrentParticipantsCount();
	const remainingSlots = 90 - currentParticipants;
	const registrationAllow = currentParticipants < 90 && remainingSlots >= 3;
	
	return { 
		registrationAllow,
		currentParticipants,
		remainingSlots
	};
}