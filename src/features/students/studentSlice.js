import { createAsyncThunk, createSlice, createSelector } from "@reduxjs/toolkit";

// Demo API thunk. Replace the URL with your backend endpoint when available.
export const fetchStudents = createAsyncThunk("students/fetchStudents", async () => {
  const response = await fetch("/api/students");
  if (!response.ok) throw new Error("Unable to fetch students");
  return response.json();
});
const initialState = { items:[
  {id:"STU001",name:"Aarav Das",department:"CSE",semester:"5",section:"A",email:"aarav@example.com"},
  {id:"STU002",name:"Diya Sen",department:"IT",semester:"5",section:"A",email:"diya@example.com"},
  {id:"STU003",name:"Rohan Paul",department:"CSE",semester:"3",section:"B",email:"rohan@example.com"},
  {id:"STU004",name:"Mira Roy",department:"ECE",semester:"5",section:"B",email:"mira@example.com"}
], status:"idle", error:null };
const studentSlice = createSlice({
  name:"students", initialState,
  reducers:{
    addStudent:(state,action)=>{
      if(!state.items.some(s=>s.id.toLowerCase()===action.payload.id.toLowerCase()))
        state.items.push(action.payload);
    },
    updateStudent:(state,action)=>{
      const i=state.items.findIndex(s=>s.id===action.payload.id);
      if(i!==-1) state.items[i]=action.payload;
    },
    deleteStudent:(state,action)=>{ state.items=state.items.filter(s=>s.id!==action.payload); }
  },
  extraReducers:(builder)=>builder
    .addCase(fetchStudents.pending,(state)=>{state.status="loading";state.error=null;})
    .addCase(fetchStudents.fulfilled,(state,action)=>{state.status="succeeded";state.items=action.payload;})
    .addCase(fetchStudents.rejected,(state,action)=>{state.status="failed";state.error=action.error.message;})
});
export const {addStudent,updateStudent,deleteStudent}=studentSlice.actions;
export const selectAllStudents=(state)=>state.students.items;
export const selectStudentById=(state,id)=>state.students.items.find(s=>s.id===id);
export const selectStudentCount=createSelector([selectAllStudents],items=>items.length);
export default studentSlice.reducer;