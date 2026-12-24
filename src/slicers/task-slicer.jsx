import { createSlice } from "@reduxjs/toolkit"

let initialState = {
    sharedAppointmentsCount:0,
    sharedAppointments:[]
}

const TaskSlicer = createSlice({
    name:'TaskSlicer',
    initialState,
    reducers: {
    addToShare: (state, action) => {
        state.sharedAppointments.push(action.payload);
        state.sharedAppointmentsCount = state.sharedAppointments.length;
    },

    removeFromShare: (state, action) => {
        state.sharedAppointments = state.sharedAppointments.filter(
            appointment => appointment.id !== action.payload
        );
        state.sharedAppointmentsCount = state.sharedAppointments.length;
    }
}
})
export const { addToShare, removeFromShare } = TaskSlicer.actions;
export default TaskSlicer.reducer;