import { describe,it,expect } from "vitest";
import studentsReducer,{addStudent} from "../students/studentSlice";
import attendanceReducer,{markAttendance} from "./attendanceSlice";
describe("attendance reducers",()=>{
 it("adds a student",()=>{const state=studentsReducer(undefined,addStudent({id:"X1",name:"Test",department:"CSE",semester:"1",section:"A",email:"x@x.com"}));expect(state.items.some(s=>s.id==="X1")).toBe(true);});
 it("updates instead of duplicating same student subject and date",()=>{
  const record={id:"X1_Math_2026-12-11",studentId:"X1",subject:"Math",date:"2026-12-11",status:"P"};
  let state=attendanceReducer(undefined,markAttendance(record));
  state=attendanceReducer(state,markAttendance({...record,status:"A"}));
  expect(state.records).toHaveLength(1);expect(state.records[0].status).toBe("A");
 });
});