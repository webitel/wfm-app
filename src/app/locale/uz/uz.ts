import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Sozlamalar',
			text: "Ushbu bo'limda modulning boshlang'ich sozlamalari mavjud",
		},
		[WfmSections.Agents]: {
			name: 'Agentlar',
			text: 'Barcha agentlar ro‘yxatini va ularning jadvalini ko‘rishingiz mumkin',
		},
		[WfmSections.Schedules]: {
			name: 'Jadvalar',
			text: 'Siz jadval yaratishingiz va boshqarishingiz mumkin',
		},
	},
	agents: {
		emptyResult: 'Hech narsa topilmadi',
	},
	addAbsencePopup: {
		title: "Yo'qlik qo'shish",
		absences: "Yo'qliklar",
		typeOfAbsence: "Yo'qlik turi",
		agentName: 'Agent ismi',
	},
	validation: {
		absencePeriodsNotOverlap:
			"Yo'qlik davrlari bir-biriga to'g'ri kelmasligi kerak",
	},
	configuration: {
		lookups: 'Kutubxonalar',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: "To'xtash shablonlari | To'xtash shablonlari",
			template: 'Shablon',
			pauseReason: "To'xtash sababi",
			notSelected: 'Tanlanmagan',
			duration: 'Davomiyligi (daqiqa)',
		},
		shiftTemplates: {
			shiftTemplates: 'Smena shabloni | Smena shablonlari',
			template: 'Shablon',
			start: 'Boshlanish',
			end: 'Tugash',
			duration: 'Davomiyligi (soat:daqiqa)',
		},
		workingConditions: {
			workingConditions: 'Ish shartlari',
			workdayDuration: 'Ish kuni davomiyligi (soat)',
			workdaysPerMonth: 'Oyiga ish kunlari',
			vacationDaysPerYear: "Yiliga ta'til kunlari",
			sickLeavesPerYear: 'Yiliga kasallik kunlari',
			daysOffPerYear: 'Yiliga dam olish kunlari',
			pauseDuration: "To'xtash davomiyligi (daqiqa)",
		},
	},
	schedules: {
		startDate: 'Boshlanish sanasi',
		endDate: 'Tugash sanasi',
		timelineFrom: 'Vaqt shkalasi boshi',
		timelineTo: 'Vaqt shkalasi oxiri',
		specialTimeSkills: "Maxsus vaqt ko'nikmalari",
		blockOutsideActivity: 'Smenadan tashqari operator faolligini bloklash',
		createSchedule: 'Yangi jadval yaratish',
		editSchedule: 'Jadvalni tahrirlash',
		deleteConfirmationText:
			'Tanlangan {selected} ta yozuvdan {deletable} tasini o‘chirishni xohlaysizmi? Faqat Draft holatidagi jadvallarni o‘chirish mumkin.',
		editConfirmation: 'Jadvalni tahrirlashni tasdiqlash',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				"Yangi davrdan tashqaridagi smenalar o'chiriladi. Davom etasizmi?",
			[ScheduleChangedField.Assignment]:
				"Jadvalning barcha smenalari o'chiriladi. Davom etasizmi?",
		},
	},
};
