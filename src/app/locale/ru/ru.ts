import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Конфигурации',
			text: 'Этот раздел содержит начальные данные конфигурации модуля',
		},
		[WfmSections.Agents]: {
			name: 'Агенты',
			text: 'Вы можете увидеть список всех агентов и их расписания',
		},
		[WfmSections.Schedules]: {
			name: 'Расписания',
			text: 'Вы можете создавать и управлять расписаниями',
		},
	},
	agents: {
		emptyResult: 'Ничего не найдено',
	},
	addAbsencePopup: {
		title: 'Добавить отсутствие',
		absences: 'Отсутствия',
		typeOfAbsence: 'Тип отсутствия',
		agentName: 'Имя оператора',
	},
	validation: {
		absencePeriodsNotOverlap: 'Периоды отсутствий не могут пересекаться',
	},
	configuration: {
		lookups: 'Справочники',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Шаблон пауз | Шаблоны пауз',
			template: 'Шаблон',
			pauseReason: 'Причина паузы',
			notSelected: 'Не выбрано',
			duration: 'Длительность (мин)',
		},
		shiftTemplates: {
			shiftTemplates: 'Шаблон смен | Шаблоны смен',
			template: 'Шаблон',
			start: 'Начало',
			end: 'Конец',
			duration: 'Длительность (чч:мм)',
		},
		workingConditions: {
			workingConditions: 'Условия работы',
			workdayDuration: 'Длительность рабочего дня (час.)',
			workdaysPerMonth: 'Количество рабочих дней в месяц',
			vacationDaysPerYear: 'Количество дней отпуска в год',
			sickLeavesPerYear: 'Количество дней больничного в год',
			daysOffPerYear: 'Количество выходных дней в год',
			pauseDuration: 'Длительность перерыва (мин)',
		},
	},
	schedules: {
		startDate: 'Дата начала',
		endDate: 'Дата окончания',
		timelineFrom: 'Шкала с',
		timelineTo: 'Шкала до',
		specialTimeSkills: 'Навыки для Special time',
		blockOutsideActivity: 'Блокировать активность оператора вне смены',
		createSchedule: 'Создать график',
		editSchedule: 'Редактировать график',
		deleteConfirmationText:
			'Вы уверены, что хотите удалить {deletable} из {selected} выбранных записей? Удалить можно только графики в статусе Draft.',
		editConfirmation: 'Подтверждение изменений графика',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Смены вне нового периода будут удалены. Продолжить?',
			[ScheduleChangedField.Assignment]:
				'Все смены графика будут удалены. Продолжить?',
		},
	},
};
