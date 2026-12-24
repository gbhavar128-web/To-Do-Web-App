import axios from "axios";
import { useFormik } from "formik";
import { useNavigate } from "react-router-dom";
import * as yup from "yup";
export function TodoRegister(){
    let navigate = useNavigate();
    
    const formik = useFormik({
       initialValues:{
        user_id:'',
        user_name:'',
        password:'',
        email:''
       },
       validationSchema:yup.object({
          user_id:yup.string().trim().required('User id must Required').min(3, 'User id too Short')
                     .matches(/^[A-Za-z0-9_]+$/, 'Only letters, numbers and _ allowed'),
          user_name:yup.string().trim().required('User Name Required').min(3, 'Name too Short'),
          password:yup.string().required('Password Required').min(6, 'Minimum 6 characters'),
          email:yup.string().trim().required('Email Required').email('Invalid Email')
       }),

       onSubmit:(user, { setFieldError, resetForm })=>{
        const newUser = {
            ...user,
            user_id: user.user_id.trim(),
            user_name: user.user_name.trim(),
            email: user.email.trim().toLowerCase()
        };
        return axios.get(`http://localhost:3000/users`)
        .then(response=>{
            const users = response.data;
            if (users.some(u => String(u.user_id).toLowerCase() === newUser.user_id.toLowerCase())) {
                setFieldError('user_id', 'User id already taken');
                return;
            }
            if (users.some(u => String(u.email).toLowerCase() === newUser.email)) {
                setFieldError('email', 'Email already registered');
                return;
            }
            return axios.post(`http://localhost:3000/users`, newUser)
                .then(()=>{
                    alert('Registered Successfully..');
                    resetForm();
                    navigate('login');
                });
        })
        .catch(() => alert('Registration failed. Please try again.'));
       }
    })
    return(
        <form onSubmit={formik.handleSubmit} noValidate>
            <dl>
                <dt>User Id</dt>
                <dd><input type="text" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.user_id} name="user_id" /></dd>
                <dd className="text-danger">{formik.touched.user_id && formik.errors.user_id}</dd>
                <dt>User Name</dt>
                <dd><input type="text" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.user_name} name="user_name" /></dd>
                <dd className="text-danger">{formik.touched.user_name && formik.errors.user_name}</dd>
                <dt>Password</dt>
                <dd><input type="password" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.password} name="password" /></dd>
                <dd className="text-danger">{formik.touched.password && formik.errors.password}</dd>
                <dt>Email</dt>
                <dd><input type="text" onChange={formik.handleChange} onBlur={formik.handleBlur} value={formik.values.email} name="email" /></dd>
                <dd className="text-danger">{formik.touched.email && formik.errors.email}</dd>
            </dl>
            <button type="submit" className="btn btn-primary" disabled={formik.isSubmitting}>Register</button>
        </form>
    )
}