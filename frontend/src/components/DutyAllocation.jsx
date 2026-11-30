import { useEffect, useState } from 'react';
import './DutyAllocation.css';

import { getExaminations } from '../services/examinationService';

import {
  generateDutyAllocation,
  getDutyAllocations,
  sendDutyEmails
} from '../services/dutyAllocationService';

function DutyAllocation() {
  const [examinations, setExaminations] = useState([]);
  const [selectedExam, setSelectedExam] = useState('');
  const [duties, setDuties] = useState([]);

  const [loading, setLoading] = useState(false);
  const [emailLoading, setEmailLoading] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [emailResult, setEmailResult] = useState(null);

  useEffect(() => {
    loadExaminations();
  }, []);

  const loadExaminations = async () => {
    try {
      const response = await getExaminations();
      setExaminations(response.data || []);
    } catch (err) {
      setError('Unable to load examinations');
    }
  };

  const loadDuties = async (examId) => {
    try {
      const response = await getDutyAllocations(examId);
      setDuties(response.data || []);
    } catch (err) {
      setError('Unable to load duty allocations');
    }
  };

  const handleExamChange = async (e) => {
    const examId = e.target.value;

    setSelectedExam(examId);
    setDuties([]);
    setMessage('');
    setError('');
    setEmailResult(null);

    if (examId) {
      await loadDuties(examId);
    }
  };

  const handleGenerate = async () => {
    if (!selectedExam) {
      setError('Please select an examination');
      return;
    }

    try {
      setLoading(true);
      setError('');
      setMessage('');
      setEmailResult(null);

      const response = await generateDutyAllocation(selectedExam);

      setMessage(response.message);

      await loadDuties(selectedExam);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to generate duty allocation'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSendEmails = async () => {
    if (!selectedExam) {
      setError('Please select an examination');
      return;
    }

    const confirmed = window.confirm(
      'Are you sure you want to send examination duty emails to the assigned teachers?'
    );

    if (!confirmed) {
      return;
    }

    try {
      setEmailLoading(true);
      setError('');
      setMessage('');
      setEmailResult(null);

      const response = await sendDutyEmails(selectedExam);

      setEmailResult(response);
      setMessage(
        response.message || 'Duty emails processed successfully.'
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        'Unable to send duty emails'
      );
    } finally {
      setEmailLoading(false);
    }
  };

  const totalDuties = duties.length;

  const assignedDuties = duties.filter(
    (duty) => duty.status === 'Assigned'
  ).length;

  const unassignedDuties = duties.filter(
    (duty) => duty.status === 'Unassigned'
  ).length;

  return (
    <div className="duty-allocation-page">
      <div className="duty-header">
        <h2>Automated Exam Duty Allocation</h2>
        <p>Generate and manage teacher examination duties.</p>
      </div>

      <div className="duty-selection">
        <label>Select Examination</label>

        <select
          value={selectedExam}
          onChange={handleExamChange}
        >
          <option value="">Select an examination</option>

          {examinations.map((exam) => (
            <option key={exam.id} value={exam.id}>
              {exam.exam_name} - {String(exam.exam_date).slice(0, 10)}
            </option>
          ))}
        </select>

        <button
          onClick={handleGenerate}
          disabled={!selectedExam || loading}
        >
          {loading
            ? 'Generating...'
            : 'Generate Duties Automatically'}
        </button>
      </div>

      {message && (
        <div className="duty-success">
          {message}
        </div>
      )}

      {error && (
        <div className="duty-error">
          {error}
        </div>
      )}

      {selectedExam && (
        <>
          <div className="duty-summary">
            <div className="duty-summary-card">
              <h3>{totalDuties}</h3>
              <p>Total Rooms / Duties</p>
            </div>

            <div className="duty-summary-card">
              <h3>{assignedDuties}</h3>
              <p>Assigned</p>
            </div>

            <div className="duty-summary-card">
              <h3>{unassignedDuties}</h3>
              <p>Unassigned</p>
            </div>
          </div>

          <div className="duty-table-container">
            <h3>Teacher Duty Roster</h3>

            {duties.length === 0 ? (
              <p>
                No duties generated yet. Click Generate Duties Automatically.
              </p>
            ) : (
              <table className="duty-table">
                <thead>
                  <tr>
                    <th>Room</th>
                    <th>Teacher</th>
                    <th>Date</th>
                    <th>Duty Start</th>
                    <th>Duty End</th>
                    <th>Workload</th>
                    <th>Status</th>
                    <th>Reason</th>
                  </tr>
                </thead>

                <tbody>
                  {duties.map((duty) => (
                    <tr key={duty.duty_id}>
                      <td>{duty.room_number}</td>
                      <td>{duty.faculty_name || '-'}</td>
                      <td>{String(duty.duty_date).slice(0, 10)}</td>
                      <td>{String(duty.duty_start).slice(0, 5)}</td>
                      <td>{String(duty.duty_end).slice(0, 5)}</td>
                      <td>
                        {duty.workload_minutes
                          ? `${duty.workload_minutes} min`
                          : '-'}
                      </td>
                      <td>{duty.status}</td>
                      <td>{duty.unassigned_reason || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          {/* Teacher email section */}
          <div className="duty-email-section">
            <h3>Teacher Notifications</h3>

            <p>
              Send individual examination duty details to assigned teachers
              through email.
            </p>

            <button
              className="send-duty-email-button"
              onClick={handleSendEmails}
              disabled={
                !selectedExam ||
                duties.length === 0 ||
                assignedDuties === 0 ||
                emailLoading
              }
            >
              {emailLoading
                ? 'Sending Emails...'
                : '📧 Send Duty Emails to Teachers'}
            </button>

            {unassignedDuties > 0 && (
              <p className="duty-email-warning">
                Warning: {unassignedDuties} duty/duties are unassigned.
                Only assigned teachers will receive emails.
              </p>
            )}

            {emailResult && (
              <div className="duty-email-result">
                <h4>Email Sending Results</h4>

                <p>
                  {emailResult.message ||
                    'Email sending process completed.'}
                </p>

                {emailResult.sent !== undefined && (
                  <p>
                    <strong>Successfully sent:</strong>{' '}
                    {emailResult.sent}
                  </p>
                )}

                {emailResult.failed !== undefined && (
                  <p>
                    <strong>Failed:</strong>{' '}
                    {emailResult.failed}
                  </p>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default DutyAllocation;