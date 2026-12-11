import { configureStore } from "@reduxjs/toolkit";
import studentsReducer from "../features/students/studentSlice";
import attendanceReducer from "../features/attendance/attendanceSlice";
import filtersReducer from "../features/filters/filterSlice";

const loadState = () => {
  try { return JSON.parse(localStorage.getItem("attendance-app-state") || "null"); }
  catch { return null; }
};
const saveState = (state) => {
  try {
    localStorage.setItem("attendance-app-state", JSON.stringify({
      students: state.students, attendance: state.attendance
    }));
  } catch { /* storage may be unavailable */ }
};
const logger = (store) => (next) => (action) => {
  console.log("Redux action:", action.type);
  return next(action);
};
export const store = configureStore({
  reducer:{ students:studentsReducer, attendance:attendanceReducer, filters:filtersReducer },
  preloadedState: loadState() || undefined,
  middleware:(getDefaultMiddleware)=>getDefaultMiddleware().concat(logger)
});
store.subscribe(()=>saveState(store.getState()));