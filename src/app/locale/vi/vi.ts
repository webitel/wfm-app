import { WfmSections } from '@webitel/ui-sdk/enums';

import { ScheduleChangedField } from '../../../modules/schedules/enums/ScheduleChangedField';

export default {
	wfm: 'WFM',
	startPage: {
		configuration: {
			name: 'Cấu hình',
			text: 'Phần này chứa dữ liệu cấu hình ban đầu của mô-đun',
		},
		[WfmSections.Agents]: {
			name: 'Đại lý',
			text: 'Bạn có thể xem danh sách tất cả các đại lý và lịch trình của họ',
		},
		[WfmSections.Schedules]: {
			name: 'Lịch trình',
			text: 'Bạn có thể tạo và quản lý lịch trình',
		},
	},
	agents: {
		emptyResult: 'Không tìm thấy kết quả',
	},
	addAbsencePopup: {
		title: 'Thêm vắng mặt',
		absences: 'Vắng mặt',
		typeOfAbsence: 'Loại vắng mặt',
		agentName: 'Tên tổng đài viên',
	},
	validation: {
		absencePeriodsNotOverlap:
			'Các khoảng thời gian vắng mặt không được chồng lấn',
	},
	configuration: {
		lookups: 'Tra cứu',
	},
	lookups: {
		pauseTemplates: {
			pauseTemplates: 'Mẫu tạm dừng',
			template: 'Mẫu',
			pauseReason: 'Lý do tạm dừng',
			notSelected: 'Chưa chọn',
			duration: 'Thời gian (phút)',
		},
		shiftTemplates: {
			shiftTemplates: 'Mẫu ca làm việc',
			template: 'Mẫu',
			start: 'Bắt đầu',
			end: 'Kết thúc',
			duration: 'Thời gian (giờ:phút)',
		},
		workingConditions: {
			workingConditions: 'Điều kiện làm việc',
			workdayDuration: 'Thời gian làm việc trong ngày (giờ)',
			workdaysPerMonth: 'Số ngày làm việc trong tháng',
			vacationDaysPerYear: 'Số ngày nghỉ phép trong năm',
			sickLeavesPerYear: 'Số ngày nghỉ ốm trong năm',
			daysOffPerYear: 'Số ngày nghỉ trong năm',
			pauseDuration: 'Thời gian tạm dừng (phút)',
		},
	},
	schedules: {
		startDate: 'Ngày bắt đầu',
		endDate: 'Ngày kết thúc',
		timelineFrom: 'Thang thời gian từ',
		timelineTo: 'Thang thời gian đến',
		specialTimeSkills: 'Kỹ năng thời gian đặc biệt',
		blockOutsideActivity: 'Chặn hoạt động của nhân viên ngoài ca',
		createSchedule: 'Tạo lịch mới',
		editSchedule: 'Chỉnh sửa lịch',
		deleteConfirmationText:
			'Bạn có chắc chắn muốn xóa {deletable} trong số {selected} bản ghi đã chọn không? Chỉ có thể xóa lịch ở trạng thái Draft.',
		editConfirmation: 'Xác nhận chỉnh sửa lịch',
		editConfirmationText: {
			[ScheduleChangedField.Period]:
				'Các ca ngoài khoảng thời gian mới sẽ bị xóa. Bạn có muốn tiếp tục?',
			[ScheduleChangedField.Assignment]:
				'Tất cả ca của lịch sẽ bị xóa. Bạn có muốn tiếp tục?',
		},
	},
};
