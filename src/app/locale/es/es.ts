import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Configuraciones',
			text: 'Esta sección contiene los datos de configuración inicial del módulo',
		},
		[WfmSections.Agents]: {
			name: 'Agentes',
			text: 'Puedes ver la lista de todos los agentes y sus horarios',
		},
		[WfmSections.Schedules]: {
			name: 'Horarios',
			text: 'Puedes crear y gestionar horarios',
		},
	},
	agents: {
		emptyResult: 'No se encontraron resultados',
	},
	addAbsencePopup: {
		title: 'Añadir ausencia',
		absences: 'Ausencias',
		typeOfAbsence: 'Tipo de ausencia',
		agentName: 'Nombre del agente',
	},
	validation: {
		absencePeriodsNotOverlap: 'Los períodos de ausencia no deben superponerse',
	},
	configuration: {
		lookups: 'Búsquedas',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Plantilla de pausa | Plantillas de pausa',
			template: 'Plantilla',
			pauseReason: 'Motivo de pausa',
			notSelected: 'No seleccionado',
			duration: 'Duración (min)',
		},
		shiftTemplates: {
			shiftTemplates: 'Plantilla de turno | Plantillas de turnos',
			template: 'Plantilla',
			start: 'Inicio',
			end: 'Fin',
			duration: 'Duración (hh:mm)',
		},
		workingConditions: {
			workingConditions: 'Condiciones de trabajo',
			workdayDuration: 'Duración del día laboral (hrs)',
			workdaysPerMonth: 'Días laborables al mes',
			vacationDaysPerYear: 'Días de vacaciones al año',
			sickLeavesPerYear: 'Días de enfermedad al año',
			daysOffPerYear: 'Días libres al año',
			pauseDuration: 'Duración de la pausa (min)',
		},
	},
	schedules: {
		startDate: 'Fecha de inicio',
		endDate: 'Fecha de finalización',
		timelineFrom: 'Escala de tiempo desde',
		timelineTo: 'Escala de tiempo hasta',
		specialTimeSkills: 'Habilidades de horario especial',
		blockOutsideActivity: 'Bloquear la actividad del agente fuera del turno',
		createSchedule: 'Crear nuevo horario',
		editSchedule: 'Editar horario',
		deleteConfirmationText:
			'¿Está seguro de que desea eliminar {deletable} de {selected} registros seleccionados? Solo se pueden eliminar los horarios en estado Draft.',
		editConfirmation: 'Confirmación de edición del horario',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Los turnos fuera del nuevo período se eliminarán. ¿Desea continuar?',
			[ScheduleChangedField.Assignment]:
				'Se eliminarán todos los turnos del horario. ¿Desea continuar?',
		},
	},
};
