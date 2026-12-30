import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Конфігурації',
			text: 'Цей розділ містить початкові дані конфігурації модуля',
		},
		[WfmSections.Agents]: {
			name: 'Агенти',
			text: 'Ви можете переглянути список усіх агентів і їхні розклади',
		},
		[WfmSections.Schedules]: {
			name: 'Розклади',
			text: 'Ви можете створювати та керувати розкладами',
		},
	},
	agents: {
		emptyResult: 'Нічого не знайдено',
	},
	addAbsencePopup: {
		title: 'Додати відсутність',
		absences: 'Відсутності',
		typeOfAbsence: 'Тип відсутності',
		agentName: "Ім'я оператора",
	},
	validation: {
		absencePeriodsNotOverlap: 'Періоди відсутностей не можуть перетинатися',
	},
	configuration: {
		lookups: 'Довідники',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Шаблон пауз | Шаблони пауз',
			template: 'Шаблон',
			pauseReason: 'Причина паузи',
			notSelected: 'Не вибрано',
			duration: 'Тривалість (хв)',
		},
		shiftTemplates: {
			shiftTemplates: 'Шаблон змін | Шаблони змін',
			template: 'Шаблон',
			start: 'Початок',
			end: 'Кінець',
			duration: 'Тривалість (гг:хх)',
		},
		workingConditions: {
			workingConditions: 'Умови роботи',
			workdayDuration: 'Тривалість робочого дня (год.)',
			workdaysPerMonth: 'Кількість робочих днів на місяць',
			vacationDaysPerYear: 'Кількість днів відпустки на рік',
			sickLeavesPerYear: 'Кількість днів лікарняного на рік',
			daysOffPerYear: 'Кількість вихідних днів на рік',
			pauseDuration: 'Тривалість перерви (хв)',
		},
	},
	schedules: {
		startDate: 'Дата початку',
		endDate: 'Дата кінця',
		timelineFrom: 'Шкала з',
		timelineTo: 'Шкала до',
		specialTimeSkills: 'Навички для Special time',
		blockOutsideActivity: 'Блокувати активність оператора поза зміною',
		createSchedule: 'Створити графік',
		editSchedule: 'Редагувати графік',
		deleteConfirmationText:
			'Ви впевнені, що хочете видалити {deletable} із {selected} обраних записів? Видалити можна лише графіки в статусі Draft.',
		editConfirmation: 'Підтвердження змін графіка',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Зміни поза новим періодом буде видалено. Продовжити?',
			[ScheduleChangedField.Assignment]:
				'Усі зміни графіка буде видалено. Продовжити?',
		},
	},
};
