import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Configurații',
			text: 'Această secțiune conține datele inițiale de configurare a modulului',
		},
		[WfmSections.Agents]: {
			name: 'Agenți',
			text: 'Poți vedea lista tuturor agenților și programele lor',
		},
		[WfmSections.Schedules]: {
			name: 'Programe',
			text: 'Poți crea și gestiona programe',
		},
	},
	agents: {
		emptyResult: 'Nu s-au găsit rezultate',
	},
	addAbsencePopup: {
		title: 'Adaugă absență',
		absences: 'Absențe',
		typeOfAbsence: 'Tipul absenței',
		agentName: 'Numele agentului',
	},
	validation: {
		absencePeriodsNotOverlap:
			'Perioadele de absență nu trebuie să se suprapună',
	},
	configuration: {
		lookups: 'Căutări',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Șablon de pauză | Șabloane de pauză',
			template: 'Șablon',
			pauseReason: 'Motiv de pauză',
			notSelected: 'Neales',
			duration: 'Durata (min)',
		},
		shiftTemplates: {
			shiftTemplates: 'Șablon de schimb | Șabloane de schimb',
			template: 'Șablon',
			start: 'Început',
			end: 'Sfârșit',
			duration: 'Durata (hh:mm)',
		},
		workingConditions: {
			workingConditions: 'Condiții de lucru',
			workdayDuration: 'Durata zilei de lucru (ore)',
			workdaysPerMonth: 'Zile de lucru pe lună',
			vacationDaysPerYear: 'Zile de concediu pe an',
			sickLeavesPerYear: 'Zile de concediu medical pe an',
			daysOffPerYear: 'Zile libere pe an',
			pauseDuration: 'Durata pauzei (min)',
		},
	},
	schedules: {
		startDate: 'Data de început',
		endDate: 'Data de sfârșit',
		timelineFrom: 'Axa timpului de la',
		timelineTo: 'Axa timpului până la',
		specialTimeSkills: 'Abilități pentru timp special',
		blockOutsideActivity: 'Blochează activitatea agentului în afara turei',
		createSchedule: 'Creează program nou',
		editSchedule: 'Editează programul',
		deleteConfirmationText:
			'Sigur doriți să ștergeți {deletable} din {selected} înregistrări selectate? Pot fi șterse doar programele în starea Draft.',
		editConfirmation: 'Confirmarea editării programului',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Turele din afara noii perioade vor fi șterse. Doriți să continuați?',
			[ScheduleChangedField.Assignment]:
				'Toate turele programului vor fi șterse. Doriți să continuați?',
		},
	},
};
