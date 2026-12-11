import { createSlice } from "@reduxjs/toolkit";
const today=new Date().toISOString().slice(0,10);
const filterSlice=createSlice({
  name:"filters",
  initialState:{search:"",department:"All",semester:"All",section:"All",date:today,subject:"Mathematics",reportStudent:"All",fromDate:"",toDate:""},
  reducers:{
    setFilter:(state,action)=>{state[action.payload.name]=action.payload.value;},
    resetFilters:(state)=>{state.search="";state.department="All";state.semester="All";state.section="All";state.reportStudent="All";state.fromDate="";state.toDate="";}
  }
});
export const {setFilter,resetFilters}=filterSlice.actions;
export default filterSlice.reducer;