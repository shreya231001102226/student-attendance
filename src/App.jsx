import React,{useMemo,useState} from "react";
import {useDispatch,useSelector} from "react-redux";
import {addStudent,updateStudent,deleteStudent,selectAllStudents} from "./features/students/studentSlice";
import {markAttendance,updateAttendance} from "./features/attendance/attendanceSlice";
import {setFilter,resetFilters} from "./features/filters/filterSlice";
import {selectAttendanceSummary,selectAttendancePercentages,selectLowAttendance,selectFilteredStudents,selectFilteredReports} from "./features/attendance/selectors";
import {Doughnut,Bar} from "react-chartjs-2";
import {Chart as ChartJS,ArcElement,Tooltip,Legend,BarElement,CategoryScale,LinearScale} from "chart.js";
ChartJS.register(ArcElement,Tooltip,Legend,BarElement,CategoryScale,LinearScale);
const subjects=["Mathematics","DBMS","Operating Systems","Computer Networks","English"];
const blank={id:"",name:"",department:"CSE",semester:"5",section:"A",email:""};
export default function App(){
 const dispatch=useDispatch();
 const filters=useSelector(s=>s.filters);
 const students=useSelector(selectAllStudents);
 const visible=useSelector(selectFilteredStudents);
 const records=useSelector(selectFilteredReports);
 const summary=useSelector(selectAttendanceSummary);
 const percentages=useSelector(selectAttendancePercentages);
 const [form,setForm]=useState(blank);
 const [editing,setEditing]=useState(false);
 const [threshold,setThreshold]=useState(45);
 const low=useSelector(useMemo(()=>selectLowAttendance(threshold),[threshold]));
 const set=(name,value)=>dispatch(setFilter({name,value}));
 const classStudents=students.filter(s=>s.semester===filters.semester||filters.semester==="All").filter(s=>s.section===filters.section||filters.section==="All");
 const updateForm=(e)=>setForm({...form,[e.target.name]:e.target.value});
 const submitStudent=(e)=>{e.preventDefault();if(!form.id||!form.name)return;
   if(editing)dispatch(updateStudent(form));else dispatch(addStudent(form));setForm(blank);setEditing(false);};
 const editStudent=s=>{setForm(s);setEditing(true);window.scrollTo({top:0,behavior:"smooth"});};
 const statusFor=(id)=>records.find(r=>r.studentId===id&&r.subject===filters.subject&&r.date===filters.date)?.status||"";
 const changeStatus=(studentId,status)=>dispatch(markAttendance({id:`${studentId}_${filters.subject}_${filters.date}`,studentId,subject:filters.subject,date:filters.date,semester:students.find(s=>s.id===studentId)?.semester,section:students.find(s=>s.id===studentId)?.section,status}));
 const exportCSV=()=>{
   const rows=[["Date","Student ID","Student Name","Subject","Status"],...records.map(r=>[r.date,r.studentId,students.find(s=>s.id===r.studentId)?.name||"",r.subject,r.status])];
   const csv=rows.map(row=>row.map(v=>`"${String(v??"").replaceAll('"','""')}"`).join(",")).join("\n");
   const url=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));const a=document.createElement("a");a.href=url;a.download="attendance-report.csv";a.click();URL.revokeObjectURL(url);
 };
 const chartData={labels:["Present","Absent","Internship placed","Official engagement"],datasets:[{data:[summary.present,summary.absent,summary.placed,summary.engagement]}]};
 const barData={labels:percentages.map(s=>s.name),datasets:[{label:"Attendance %",data:percentages.map(s=>s.percentage)}]};
 return <main className="container">
  <header><div><h1>Student Attendance Management</h1><p>Manage students, daily attendance and reports</p></div><span className="tag">Redux Toolkit</span></header>
  <section className="stats">
   <article><small>Students</small><strong>{students.length}</strong></article>
   <article><small>Attendance entries</small><strong>{summary.total}</strong></article>
   <article><small>Present</small><strong>{summary.present}</strong></article>
   <article><small>Absent</small><strong>{summary.absent}</strong></article>
   <article><small>Internship / Engagement</small><strong>{summary.placed+summary.engagement}</strong></article>
  </section>
  <section className="panel"><h2>{editing?"Edit student":"Add student"}</h2><form className="student-form" onSubmit={submitStudent}>
   {["id","name","email"].map(k=><label key={k}>{k==="id"?"Student ID":k[0].toUpperCase()+k.slice(1)}<input name={k} value={form[k]} onChange={updateForm} required disabled={editing&&k==="id"} placeholder={k==="id"?"STU005":`Enter ${k}`}/></label>)}
   <label>Department<select name="department" value={form.department} onChange={updateForm}><option>CSE</option><option>IT</option><option>ECE</option><option>EE</option><option>ME</option></select></label>
   <label>Semester<select name="semester" value={form.semester} onChange={updateForm}>{[1,2,3,4,5,6,7,8].map(n=><option key={n}>{n}</option>)}</select></label>
   <label>Section<select name="section" value={form.section} onChange={updateForm}><option>A</option><option>B</option><option>C</option></select></label>
   <button>{editing?"Update student":"Add student"}</button>{editing&&<button type="button" className="secondary" onClick={()=>{setForm(blank);setEditing(false)}}>Cancel</button>}
  </form></section>
  <section className="panel"><h2>Student records</h2><div className="filters">
   <input placeholder="Search by ID or name" value={filters.search} onChange={e=>set("search",e.target.value)}/>
   <select value={filters.department} onChange={e=>set("department",e.target.value)}><option>All</option>{["CSE","IT","ECE","EE","ME"].map(x=><option key={x}>{x}</option>)}</select>
   <select value={filters.semester} onChange={e=>set("semester",e.target.value)}><option>All</option>{[1,2,3,4,5,6,7,8].map(x=><option key={x}>{x}</option>)}</select>
   <select value={filters.section} onChange={e=>set("section",e.target.value)}><option>All</option>{["A","B","C"].map(x=><option key={x}>{x}</option>)}</select>
   <button className="secondary" onClick={()=>dispatch(resetFilters())}>Reset</button>
  </div><div className="table-wrap"><table><thead><tr><th>ID</th><th>Name</th><th>Department</th><th>Semester</th><th>Section</th><th>Email</th><th>Actions</th></tr></thead><tbody>
   {visible.map(s=><tr key={s.id}><td>{s.id}</td><td>{s.name}</td><td>{s.department}</td><td>{s.semester}</td><td>{s.section}</td><td>{s.email}</td><td><button className="small secondary" onClick={()=>editStudent(s)}>Edit</button> <button className="small danger" onClick={()=>dispatch(deleteStudent(s.id))}>Delete</button></td></tr>)}
   {!visible.length&&<tr><td colSpan="7">No students found.</td></tr>}
  </tbody></table></div></section>
  <section className="panel"><h2>Mark / update attendance</h2><div className="filters">
   <label>Date<input type="date" value={filters.date} onChange={e=>set("date",e.target.value)}/></label>
   <label>Subject<select value={filters.subject} onChange={e=>set("subject",e.target.value)}>{subjects.map(x=><option key={x}>{x}</option>)}</select></label>
   <label>Semester<select value={filters.semester==="All"?"5":filters.semester} onChange={e=>set("semester",e.target.value)}>{[1,2,3,4,5,6,7,8].map(x=><option key={x}>{x}</option>)}</select></label>
   <label>Section<select value={filters.section==="All"?"A":filters.section} onChange={e=>set("section",e.target.value)}>{["A","B","C"].map(x=><option key={x}>{x}</option>)}</select></label>
  </div><p className="hint">Selecting a status again updates the existing record; duplicate student + subject + date entries are prevented.</p>
  <div className="table-wrap"><table><thead><tr><th>Student ID</th><th>Name</th><th>Attendance status</th></tr></thead><tbody>
   {classStudents.map(s=><tr key={s.id}><td>{s.id}</td><td>{s.name}</td><td><div className="status-buttons">{[["P","Present"],["A","Absent"],["PL","Internship placed"],["E","Official engagement"]].map(([v,label])=><button key={v} className={`small ${statusFor(s.id)===v?"selected":"secondary"}`} onClick={()=>changeStatus(s.id,v)}>{v} - {label}</button>)}</div></td></tr>)}
   {!classStudents.length&&<tr><td colSpan="3">No students in this class.</td></tr>}
  </tbody></table></div></section>
  <section className="panel"><h2>Attendance report</h2><div className="filters">
   <label>Student<select value={filters.reportStudent} onChange={e=>set("reportStudent",e.target.value)}><option>All</option>{students.map(s=><option key={s.id} value={s.id}>{s.id} - {s.name}</option>)}</select></label>
   <label>Subject<select value={filters.subject} onChange={e=>set("subject",e.target.value)}><option>All</option>{subjects.map(s=><option key={s}>{s}</option>)}</select></label>
   <label>From<input type="date" value={filters.fromDate} onChange={e=>set("fromDate",e.target.value)}/></label>
   <label>To<input type="date" value={filters.toDate} onChange={e=>set("toDate",e.target.value)}/></label>
   <button onClick={exportCSV}>Export CSV</button>
  </div><div className="table-wrap"><table><thead><tr><th>Date</th><th>Student ID</th><th>Student</th><th>Subject</th><th>Status</th><th>Update</th></tr></thead><tbody>
   {records.map(r=><tr key={r.id}><td>{r.date}</td><td>{r.studentId}</td><td>{students.find(s=>s.id===r.studentId)?.name||"Deleted student"}</td><td>{r.subject}</td><td>{r.status}</td><td><select value={r.status} onChange={e=>dispatch(updateAttendance({...r,status:e.target.value}))}><option value="P">Present</option><option value="A">Absent</option><option value="PL">Internship placed</option><option value="E">Official engagement</option></select></td></tr>)}
   {!records.length&&<tr><td colSpan="6">No attendance records for these filters.</td></tr>}
  </tbody></table></div></section>
  <section className="panel"><h2>Attendance percentages</h2><div className="filters"><label>Low attendance threshold (%)<input type="number" min="0" max="100" value={threshold} onChange={e=>setThreshold(Math.max(0,Math.min(100,Number(e.target.value))))}/></label></div>
   <div className="table-wrap"><table><thead><tr><th>Student</th><th>Classes counted</th><th>Present</th><th>Attendance %</th><th>Alert</th></tr></thead><tbody>{percentages.map(s=><tr key={s.id}><td>{s.name} ({s.id})</td><td>{s.classes}</td><td>{s.present}</td><td>{s.percentage}%</td><td>{s.classes>0&&s.percentage<threshold?<span className="warning">Below threshold</span>:"OK"}</td></tr>)}</tbody></table></div>
   <p className="hint">Percentage = Present ÷ (Present + Absent) × 100. PL and E are excluded from the calculation.</p>
   <h3>Students below {threshold}%</h3>{low.length?low.map(s=><span className="chip" key={s.id}>{s.name}: {s.percentage}%</span>):<p>No students below threshold.</p>}
  </section>
  <section className="panel charts"><div><h2>Attendance status summary</h2><Doughnut data={chartData}/></div><div><h2>Student attendance percentage</h2><Bar data={barData} options={{responsive:true,scales:{y:{min:0,max:100}}}}/></div></section>
  <footer>Student Attendance Management System · Demo data is stored in your browser.</footer>
 </main>;
}