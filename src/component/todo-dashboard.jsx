import axios from "axios";
import { useFormik } from "formik";
import moment from "moment";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useCookies } from "react-cookie";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, useNavigate } from "react-router-dom";
import * as yup from "yup";
import { addToShare, removeFromShare } from "../slicers/task-slicer";




const today = () => moment().format('YYYY-MM-DD');

// originalDate lets an old appointment be edited without forcing a new date
const appointmentSchema = (originalDate) => yup.object({
    title: yup.string().trim().required('Title Required').min(3, 'Title too Short').max(50, 'Title too Long'),
    description: yup.string().trim().required('Description Required').max(200, 'Maximum 200 characters'),
    date: yup.string().required('Date Required')
        .test('not-past', 'Date cannot be in the past', value => !value || value >= today() || value === originalDate)
});

const clean = (appointment) => ({
    ...appointment,
    title: appointment.title.trim(),
    description: appointment.description.trim()
});

function FieldError({ form, name }) {
    return form.touched[name] && form.errors[name]
        ? <div className="text-danger small">{form.errors[name]}</div>
        : null;
}

export function TodoDashboard() {

    const newCancelRef = useRef(null);
    const editCancelRef = useRef(null);

    const [currentPage, setCurrentPage] = useState(1);
    
    const recordsPerPage = 6;
    const [cookies, setCookie, removeCookie] = useCookies(['username', 'userid']);
    const [appointments, setAppointments] = useState([]);
    const [EditAppointment, setEditAppointment] = useState({ title: null, id: null, description: null, date: null, user_id: null });
    const [searchString, setSearchString] = useState(null);
    let navigate = useNavigate();
    let dispatch = useDispatch();
    let sharedAppointments = useSelector(
        state => state.TaskSlicer.sharedAppointments
    );

    let sharedAppointmentsCount = useSelector(
        state => state.TaskSlicer.sharedAppointmentsCount
    );

    const NewAppointmentForm = useFormik({
        initialValues: {
            title: '',
            description: '',
            date: ''
        },
        validationSchema: appointmentSchema(),
        onSubmit: (appointment) => {
            const data = { ...clean(appointment), user_id: String(cookies['userid']) };
            return axios.post(`http://localhost:3000/appointments`, data)
                .then(() => {
                    newCancelRef.current.click(); // close the modal only after saving
                    alert('Appointment Added Successfully..');
                    NewAppointmentForm.resetForm();
                    LoadAppointment();
                })
                .catch(() => alert('Could not add the appointment. Please try again.'));
        }
    })
    const EditAppointmentForm = useFormik({
        initialValues: {
            title: EditAppointment.title ?? '',
            description: EditAppointment.description ?? '',
            date: EditAppointment.date ?? '',
            user_id: EditAppointment.user_id ?? '',
            id: EditAppointment.id ?? ''
        },
        validationSchema: appointmentSchema(EditAppointment.date),
        onSubmit: (appointment) => {
            return axios.put(`http://localhost:3000/appointments/${appointment.id}`, clean(appointment))
                .then(() => {
                    editCancelRef.current.click();
                    alert('Appointment Updated Successfully');
                    LoadAppointment();
                })
                .catch(() => alert('Could not update the appointment. Please try again.'));
        },
        enableReinitialize: true
    })

    function HandleSignout() {
        removeCookie('username', { path: '/' });
        removeCookie('userid', { path: '/' });
        navigate('/');
    }

   

    const LoadAppointment = useCallback(() => {
        axios.get(`http://localhost:3000/appointments`)
            .then(response => {
                var filteredAppointments = response.data.filter(
                    item => String(item.user_id) === String(cookies['userid'])
                );
                setAppointments(filteredAppointments);
            })
            .catch(() => alert('Could not load appointments. Is the server running?'));
    }, [cookies]);


    function handleDeleteClick(id) {
        let choice = confirm('Are you sure?\n Want to Delete?');

        if (choice === true) {
            axios.delete(`http://localhost:3000/appointments/${id}`)
                .then(() => {
                    if (isShared(id)) dispatch(removeFromShare(id));
                    alert('Deleted Successfully');
                    LoadAppointment();
                })
                .catch(() => alert('Could not delete the appointment. Please try again.'));
        }
    }
    function handleEditClick(appointment) {
        setEditAppointment(appointment);
        // discards anything typed before a previous Cancel
        EditAppointmentForm.resetForm({ values: { ...appointment } });
    }
    function handleSearch(e) {
        setSearchString(e.target.value);
        setCurrentPage(1);
    }
    const filteredAppointments = useMemo(() => {
    let data = appointments;

    if (searchString !== null && searchString !== '') {
        data = data.filter(appointment =>
            (appointment.title || '').toLowerCase().includes(searchString.toLowerCase())
        );
    }

    return [...data].sort((a, b) =>
        new Date(b.date) - new Date(a.date)
    );

}, [searchString, appointments]);

    
    const totalPages = Math.ceil(filteredAppointments.length / recordsPerPage);

    const lastIndex = currentPage * recordsPerPage;
    const firstIndex = lastIndex - recordsPerPage;

    const currentRecords = filteredAppointments.slice(firstIndex, lastIndex);

    useEffect(() => {
        if (currentPage > totalPages && totalPages > 0) {
            setCurrentPage(totalPages);
        }

        if (totalPages === 0) {
            setCurrentPage(1);
        }
    }, [currentPage, totalPages]);

    function isShared(id) {
        return sharedAppointments.some(item => item.id === id);
    }

    function handleShareClick(appointment) {
        if (isShared(appointment.id)) {
            alert('Appointment already shared');
            return;
        }
        dispatch(addToShare(appointment));
        alert('Appointment shared successfully..');
    }

    function handleShareDelete(id) {
        let choice = confirm('Are you sure? Want to Delete?');

        if (choice === true) {
            dispatch(removeFromShare(id));
        }

    }

    useEffect(() => {
        LoadAppointment();
    }, [LoadAppointment]);

    if (!cookies['userid']) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="bg-light p-2 d-flex flex-column" style={{ height: '500px' }}>

            <div className="d-flex justify-content-between">
                <div>
                    <span className="fs-4 fw-bold">{cookies['username']} Dashboard</span>
                    <button data-bs-toggle="modal" data-bs-target="#newAppointment" onClick={() => NewAppointmentForm.resetForm()} className="btn btn-primary bi bi-pencil-square mx-2">New Appointment</button>
                    <button data-bs-toggle="offcanvas" data-bs-target="#shared" className="btn btn-dark bi bi-share-fill mx-2 position-relative">
                        <span className="badge rounded rounded-circle bg-danger position-absolute">
                            {sharedAppointmentsCount}
                        </span>
                    </button>
                    <div className="offcanvas offcanvas-start" id="shared">
                        <div className="offcanvas-header">
                            <h3>Shared Appointments</h3>
                            <button className="btn btn-close" data-bs-dismiss="offcanvas"></button>
                        </div>
                        <div className="offcanvas-body">
                            <table border={2} className="table table-hover">
                                <thead className="sticky-top bg-light">
                                    <tr>
                                        <th>Title</th>
                                        <th>Description</th>
                                        <th>Date</th>
                                        <th>By</th>
                                        <th>Action</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {
                                        sharedAppointments.map(appointment =>
                                            <tr key={appointment.id}>
                                                <td>{appointment.title}</td>
                                                <td>{appointment.description}</td>
                                                <td>{appointment.date}</td>
                                                <td>{appointment.user_id}</td>
                                                <td>
                                                    <button onClick={() => handleShareDelete(appointment.id)} className="btn btn-danger bi bi-trash-fill">
                                                    </button>
                                                </td>
                                            </tr>
                                        )
                                    }
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div className="modal fade" id="newAppointment">
                        <div className="modal-dialog">
                            <form onSubmit={NewAppointmentForm.handleSubmit}>
                                <div className="modal-content">
                                    <div className="modal-header">
                                        <h3>New Appointment</h3>
                                    </div>
                                    <div className="modal-body">
                                        <dl>
                                            <dt>Title</dt>
                                            <dd>
                                                <input
                                                    type="text"
                                                    name="title"
                                                    value={NewAppointmentForm.values.title}
                                                    onBlur={NewAppointmentForm.handleBlur}
                                                    onChange={NewAppointmentForm.handleChange}
                                                    className="form-control"
                                                />
                                                <FieldError form={NewAppointmentForm} name="title" />
                                            </dd>

                                            <dt>Description</dt>
                                            <dd>
                                                <textarea
                                                    name="description"
                                                    value={NewAppointmentForm.values.description}
                                                    onBlur={NewAppointmentForm.handleBlur}
                                                    onChange={NewAppointmentForm.handleChange}
                                                    className="form-control"
                                                />
                                                <FieldError form={NewAppointmentForm} name="description" />
                                            </dd>

                                            <dt>Date</dt>
                                            <dd>
                                                <input
                                                    type="date"
                                                    name="date"
                                                    value={NewAppointmentForm.values.date}
                                                    onBlur={NewAppointmentForm.handleBlur}
                                                    min={today()}
                                                    onChange={NewAppointmentForm.handleChange}
                                                    className="form-control"
                                                />
                                                <FieldError form={NewAppointmentForm} name="date" />
                                            </dd>
                                        </dl>
                                    </div>
                                    <div className="modal-footer">
                                        <button type="submit" className="btn btn-primary" disabled={NewAppointmentForm.isSubmitting}>Add</button>
                                        <button ref={newCancelRef} type="button" className="btn btn-warning" data-bs-dismiss="modal">Cancel</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
                <div>
                    <div className="input-group">
                        <input type="text" onChange={handleSearch} placeholder="search appoinment" className="form-control" />
                        <button className="btn btn-warning bi bi-search"></button>
                    </div>
                </div>
                <button onClick={HandleSignout} className="btn btn-danger bi bi-person-fill">Signout</button>
            </div>
           


            <div className="mt-4 flex-grow-1" style={{ minHeight: 0, overflowY: 'auto', overflowX: 'auto' }}>

                <table className="table table-hover">
                    <thead>
                        <tr>
                            <th>Title</th>
                            <th>Description</th>
                            <th>Date</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody>
                        {
                            filteredAppointments.length === 0 ?
                                <tr>
                                    <td colSpan={4}>No Records Found</td>
                                </tr>
                                :
                                currentRecords.map(appointment =>
                                    <tr key={appointment.id}>
                                        <td>{appointment.title}</td>
                                        <td>{appointment.description}</td>
                                        <td>{moment(appointment.date).format('dddd DD, MMMM yyyy')}</td>
                                        <td>
                                            <button
                                                onClick={() => handleEditClick(appointment)}
                                                data-bs-target="#editAppointment"
                                                data-bs-toggle="modal"
                                                className="btn btn-warning bi bi-pen-fill mx-2">
                                            </button>

                                            <button
                                                onClick={() => handleDeleteClick(appointment.id)}
                                                className="btn btn-danger bi bi-trash-fill">
                                            </button>

                                            <button
                                                onClick={() => handleShareClick(appointment)}
                                                type="button"
                                                className="btn btn-dark bi bi-share-fill mx-2">
                                            </button>
                                        </td>
                                    </tr>
                                )
                        }
                    </tbody>
                </table>
            </div>
            <div className="modal fade" id="editAppointment">
                <div className="modal-dialog">
                    <form onSubmit={EditAppointmentForm.handleSubmit}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h3>Edit Appointment</h3>
                            </div>

                            <div className="modal-body">
                                <dl>
                                    <dt>Title</dt>
                                    <dd>
                                        <input
                                            type="text"
                                            name="title"
                                            value={EditAppointmentForm.values.title}
                                            onBlur={EditAppointmentForm.handleBlur}
                                            onChange={EditAppointmentForm.handleChange}
                                            className="form-control"
                                        />
                                        <FieldError form={EditAppointmentForm} name="title" />
                                    </dd>

                                    <dt>Description</dt>
                                    <dd>
                                        <textarea
                                            name="description"
                                            value={EditAppointmentForm.values.description}
                                            onBlur={EditAppointmentForm.handleBlur}
                                            onChange={EditAppointmentForm.handleChange}
                                            className="form-control">
                                        </textarea>
                                        <FieldError form={EditAppointmentForm} name="description" />
                                    </dd>

                                    <dt>Date</dt>
                                    <dd>
                                        <input
                                            type="date"
                                            name="date"
                                            value={EditAppointmentForm.values.date}
                                            onBlur={EditAppointmentForm.handleBlur}
                                            onChange={EditAppointmentForm.handleChange}
                                            className="form-control"
                                        />
                                        <FieldError form={EditAppointmentForm} name="date" />
                                    </dd>
                                </dl>
                            </div>

                            <div className="modal-footer">
                                <button type="submit" className="btn btn-primary" disabled={EditAppointmentForm.isSubmitting}>
                                    Update
                                </button>
                                <button ref={editCancelRef} type="button" className="btn btn-warning" data-bs-dismiss="modal">
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>

            <nav className="mt-auto pt-2 flex-shrink-0">
                <ul className="pagination justify-content-center mb-0">

                   
                    <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                        <button
                            className="page-link"
                            onClick={() => setCurrentPage(currentPage - 1)}
                            disabled={currentPage === 1}>
                            Previous
                        </button>
                    </li>

                 
                    {Array.from({ length: totalPages }, (_, index) => (
                        <li
                            key={index}
                            className={`page-item ${currentPage === index + 1 ? 'active' : ''}`}>

                            <button
                                className="page-link"
                                onClick={() => setCurrentPage(index + 1)}>
                                {index + 1}
                            </button>

                        </li>
                    ))}

                 
                    <li className={`page-item ${currentPage === totalPages || totalPages === 0 ? 'disabled' : ''}`}>
                        <button
                            className="page-link"
                            onClick={() => setCurrentPage(currentPage + 1)}
                            disabled={currentPage === totalPages || totalPages === 0}>
                            Next
                        </button>
                    </li>

                </ul>
            </nav>
        </div>

    )
}