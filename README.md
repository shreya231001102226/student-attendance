# Student Attendance Management System

## Setup
1. Install Node.js (18 or later).
2. Open this folder in VS Code.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the localhost URL shown by Vite.

## Features
- Redux Toolkit centralized store with student, attendance and filter slices.
- Add, edit, delete, search and filter students.
- Mark/update P, A, PL and E attendance.
- Duplicate attendance prevention by student + subject + date.
- Attendance summary, percentage, configurable low-attendance threshold.
- Subject/student/date report filters, charts and CSV export.
- Local storage persistence and Redux action logger middleware.
- `createAsyncThunk` examples for fetching students and saving attendance.
- Reducer tests with Vitest (`npm test`).

## Important API note
The app works locally using Redux state and localStorage. The async thunk examples expect:
- `GET /api/students` returning a JSON array of students.
- `POST /api/attendance` accepting a record and returning the saved record.

Until a backend exists, do not dispatch these thunks; the UI uses local Redux actions. For a production project, implement the API and configure a Vite proxy or use your backend base URL.

## Attendance calculation
Attendance percentage = Present / (Present + Absent) * 100. Internship placed (PL) and Official Engagement (E) are excluded from the denominator.