import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";

// Demo save thunk. A real backend should accept POST /api/attendance.
export const saveAttendance = createAsyncThunk("attendance/saveAttendance", async (record) => {
  const response = await fetch("/api/attendance", {
    method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(record)
  });
  if (!response.ok) throw new Error("Unable to save attendance (check API server)");
  return await response.json();
});
const initialState={records:[],status:"idle",error:null};
const attendanceSlice=createSlice({
  name:"attendance",initialState,
  reducers:{
    markAttendance:(state,action)=>{
      const r=action.payload;
      const index=state.records.findIndex(x=>x.studentId===r.studentId && x.subject===r.subject && x.date===r.date);
      if(index>=0) state.records[index]={...state.records[index],...r};
      else state.records.push(r);
    },
    updateAttendance:(state,action)=>{
      const r=action.payload;
      const index=state.records.findIndex(x=>x.studentId===r.studentId && x.subject===r.subject && x.date===r.date);
      if(index>=0) state.records[index]={...state.records[index],status:r.status};
    },
    removeAttendance:(state,action)=>{state.records=state.records.filter(r=>r.id!==action.payload);}
  },
  extraReducers:(builder)=>builder
    .addCase(saveAttendance.pending,(state)=>{state.status="loading";state.error=null;})
    .addCase(saveAttendance.fulfilled,(state,action)=>{
      state.status="succeeded";
      const r=action.payload;
      const i=state.records.findIndex(x=>x.studentId===r.studentId&&x.subject===r.subject&&x.date===r.date);
      if(i>=0) state.records[i]={...state.records[i],...r}; else state.records.push(r);
    })
    .addCase(saveAttendance.rejected,(state,action)=>{state.status="failed";state.error=action.error.message;})
});
export const {markAttendance,updateAttendance,removeAttendance}=attendanceSlice.actions;
export const selectAttendanceRecords=(state)=>state.attendance.records;
export default attendanceSlice.reducer;