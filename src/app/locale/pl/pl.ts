import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Konfiguracje',
			text: 'Ta sekcja zawiera początkowe dane konfiguracyjne modułu',
		},
		[WfmSections.Agents]: {
			name: 'Agenci',
			text: 'Możesz zobaczyć listę wszystkich agentów i ich harmonogramy',
		},
		[WfmSections.Schedules]: {
			name: 'Harmonogramy',
			text: 'Możesz tworzyć i zarządzać harmonogramami',
		},
	},
	agents: {
		emptyResult: 'Nie znaleziono wyników',
	},
	addAbsencePopup: {
		title: 'Dodaj nieobecność',
		absences: 'Nieobecności',
		typeOfAbsence: 'Typ nieobecności',
		agentName: 'Imię agenta',
	},
	validation: {
		absencePeriodsNotOverlap: 'Okresy nieobecności nie mogą się nakładać',
	},
	configuration: {
		lookups: 'Wyszukiwanie',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Szablon zawieszenia | Szablony zawieszenia',
			template: 'Szablon',
			pauseReason: 'Przyczyna zawieszenia',
			notSelected: 'Nie wybrano',
			duration: 'Długość (min)',
		},
		shiftTemplates: {
			shiftTemplates: 'Szablon zmiany | Szablony zmian',
			template: 'Szablon',
			start: 'Początek',
			end: 'Koniec',
			duration: 'Długość (hh:mm)',
		},
		workingConditions: {
			workingConditions: 'Warunki pracy',
			workdayDuration: 'Długość dnia pracy (godz)',
			workdaysPerMonth: 'Dni pracy w miesiącu',
			vacationDaysPerYear: 'Dni urlopu w roku',
			sickLeavesPerYear: 'Dni chorobowe w roku',
			daysOffPerYear: 'Dni wolne w roku',
			pauseDuration: 'Długość przerwy (min)',
		},
	},
	schedules: {
		startDate: 'Data rozpoczęcia',
		endDate: 'Data zakończenia',
		timelineFrom: 'Oś czasu od',
		timelineTo: 'Oś czasu do',
		specialTimeSkills: 'Umiejętności czasu specjalnego',
		blockOutsideActivity: 'Blokuj aktywność agenta poza zmianą',
		createSchedule: 'Utwórz nowy grafik',
		editSchedule: 'Edytuj grafik',
		deleteConfirmationText:
			'Czy na pewno chcesz usunąć {deletable} z {selected} wybranych rekordów? Można usunąć tylko harmonogramy w statusie Draft.',
		editConfirmation: 'Potwierdzenie edycji grafiku',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Zmiany poza nowym okresem zostaną usunięte. Czy chcesz kontynuować?',
			[ScheduleChangedField.Assignment]:
				'Wszystkie zmiany grafiku zostaną usunięte. Czy chcesz kontynuować?',
		},
	},
};
