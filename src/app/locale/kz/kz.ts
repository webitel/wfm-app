import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Конфигурациялар',
			text: 'Бұл бөлімде модульдің бастапқы конфигурация деректері бар',
		},
		[WfmSections.Agents]: {
			name: 'Агенттер',
			text: 'Барлық агенттердің тізімін және олардың кестелерін көре аласыз',
		},
		[WfmSections.Schedules]: {
			name: 'Кестелер',
			text: 'Сіз кестелерді жасай және басқара аласыз',
		},
	},
	agents: {
		emptyResult: 'Ештеңе табылмады',
	},
	addAbsencePopup: {
		title: 'Болмауды қосу',
		absences: 'Болмаулар',
		typeOfAbsence: 'Болмау түрі',
		agentName: 'Оператордың аты',
	},
	validation: {
		absencePeriodsNotOverlap: 'Болмау кезеңдері қиылыспауы керек',
	},
	configuration: {
		lookups: 'Құжаттар',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Демалыс шаблоны | Демалыс шаблондары',
			template: 'Шаблон',
			pauseReason: 'Демалыс себебі',
			notSelected: 'Таңдалмаған',
			duration: 'Ұзақтығы (мин)',
		},
		shiftTemplates: {
			shiftTemplates: 'Смена шаблоны | Смена шаблондары',
			template: 'Шаблон',
			start: 'Бастау',
			end: 'Аяқтау',
			duration: 'Ұзақтығы (сағ:мин)',
		},
		workingConditions: {
			workingConditions: 'Жұмыс шарттары',
			workdayDuration: 'Жұмыс күні ұзақтығы (сағ)',
			workdaysPerMonth: 'Айдағы жұмыс күндері',
			vacationDaysPerYear: 'Жылына еңбек демалысы күндері',
			sickLeavesPerYear: 'Жылына ауру күндері',
			daysOffPerYear: 'Жылына демалыс күндері',
			pauseDuration: 'Демалыс ұзақтығы (мин)',
		},
	},
	schedules: {
		startDate: 'Басталу күні',
		endDate: 'Аяқталу күні',
		timelineFrom: 'Уақыт шкаласы басы',
		timelineTo: 'Уақыт шкаласы соңы',
		specialTimeSkills: 'Арнайы уақыт дағдылары',
		blockOutsideActivity: 'Ауысымнан тыс оператор белсенділігін бұғаттау',
		createSchedule: 'Жаңа кесте құру',
		editSchedule: 'Кестені өңдеу',
		deleteConfirmationText:
			'Таңдалған {selected} жазбаның {deletable} жазбасын жойғыңыз келетініне сенімдісіз бе? Тек Draft күйіндегі кестелерді жоюға болады.',
		editConfirmation: 'Кестені өңдеуді растау',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Жаңа кезеңнен тыс ауысымдар жойылады. Жалғастырасыз ба?',
			[ScheduleChangedField.Assignment]:
				'Кестенің барлық ауысымдары жойылады. Жалғастырасыз ба?',
		},
	},
};
