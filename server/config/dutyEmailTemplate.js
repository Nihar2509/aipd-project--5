const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  }[char]));

const formatDate = (value) => {
  if (!value) return 'N/A';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
    timeZone: 'Asia/Kolkata'
  });
};

const formatTime = (value) => {
  if (!value) return 'N/A';

  const [hours, minutes] = String(value).split(':');
  const hourNum = Number(hours);

  if (Number.isNaN(hourNum)) {
    return String(value);
  }

  const suffix = hourNum >= 12 ? 'PM' : 'AM';
  const displayHour = hourNum % 12 || 12;

  return `${displayHour}:${minutes || '00'} ${suffix}`;
};

const createDutyEmail = (facultyName, duties) => {
  const dutyRows = duties.map((duty) => `
    <tr>
      <td>${escapeHtml(formatDate(duty.duty_date))}</td>
      <td>${escapeHtml(formatTime(duty.duty_start))}</td>
      <td>${escapeHtml(formatTime(duty.duty_end))}</td>
      <td>${escapeHtml(duty.room_number)}</td>
      <td>${escapeHtml(duty.examination_name)}</td>
    </tr>
  `).join('');

  const html = `
    <div style="font-family: Arial, sans-serif; color: #333;">
      <h2>Exam Duty Allocation</h2>

      <p>Dear ${escapeHtml(facultyName)},</p>

      <p>Your examination duties have been allocated as follows:</p>

      <table border="1" cellpadding="8" cellspacing="0"
        style="border-collapse: collapse; width: 100%;">

        <thead>
          <tr style="background-color: #f2f2f2;">
            <th>Date</th>
            <th>Start Time</th>
            <th>End Time</th>
            <th>Room</th>
            <th>Examination</th>
          </tr>
        </thead>

        <tbody>
          ${dutyRows}
        </tbody>
      </table>

      <p>Please report to your assigned room on time.</p>

      <p>
        Regards,<br>
        Exam Duty Roster System
      </p>
    </div>
  `;

  const text = duties.map((duty) => `
Date: ${formatDate(duty.duty_date)}
Time: ${formatTime(duty.duty_start)} - ${formatTime(duty.duty_end)}
Room: ${duty.room_number}
Examination: ${duty.examination_name}
  `).join('\n');

  return {
    subject: 'Examination Duty Allocation',
    html,
    text
  };
};

module.exports = createDutyEmail;