import { createSelector } from "@reduxjs/toolkit";
import { selectAllStudents } from "../students/studentSlice";
import { selectAttendanceRecords } from "./attendanceSlice";
import { selectAllStudents as students } from "../students/studentSlice";

export const selectAttendanceSummary=createSelector(
  [selectAttendanceRecords],
  records=>({
    total:records.length,
    present:records.filter(r=>r.status==="P").length,
    absent:records.filter(r=>r.status==="A").length,
    placed:records.filter(r=>r.status==="PL").length,
    engagement:records.filter(r=>r.status==="E").length
  })
);
export const selectAttendancePercentages=createSelector(
  [selectAllStudents,selectAttendanceRecords],
  (studentList,records)=>studentList.map(student=>{
    const own=records.filter(r=>r.studentId===student.id);
    const eligible=own.filter(r=>r.status==="P"||r.status==="A");
    const present=eligible.filter(r=>r.status==="P").length;
    return {...student,classes:eligible.length,present,percentage:eligible.length?Math.round(present/eligible.length*100):0};
  })
);
export const selectLowAttendance=(threshold=45)=>createSelector(
  [selectAttendancePercentages], list=>list.filter(s=>s.classes>0&&s.percentage<threshold)
);
export const selectFilteredStudents=createSelector(
  [selectAllStudents,(state)=>state.filters],
  (items,f)=>items.filter(s=>
    (s.id.toLowerCase().includes(f.search.toLowerCase())||s.name.toLowerCase().includes(f.search.toLowerCase())) &&
    (f.department==="All"||s.department===f.department) &&
    (f.semester==="All"||s.semester===f.semester) &&
    (f.section==="All"||s.section===f.section))
);
export const selectFilteredReports=createSelector(
  [selectAttendanceRecords,(state)=>state.filters],
  (records,f)=>records.filter(r=>
    (f.reportStudent==="All"||r.studentId===f.reportStudent) &&
    (f.subject==="All"||r.subject===f.subject) &&
    (!f.fromDate||r.date>=f.fromDate) && (!f.toDate||r.date<=f.toDate))
);