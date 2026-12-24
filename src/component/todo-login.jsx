import axios from "axios";
import { useFormik } from "formik";
import { useCookies } from "react-cookie";
import { useNavigate } from "react-router-dom";
import * as yup from "yup"

export function TodoLogin(props) {
    const [cookies, setCookie, removeCookie] = useCookies(['username', 'userid']);
    let navigate = useNavigate();
    const formik = useFormik({
        initialValues: {
            user_id: '',
            password: ''
        },
        validationSchema:yup.object({
          user_id:yup.string().trim().required('User id must Required'),
          password:yup.string().required('Password Required')
        }),
        onSubmit: (user) => {
            return axios.get(`http://localhost:3000/users`)
                .then(response =>{
                    let result = response.data.find(item => String(item.user_id)===user.user_id.trim());
                    if (result) {
                        if (result.password===user.password) {
                           setCookie('username', result.user_name, { path: '/' });
                           setCookie('userid', result.user_id, { path: '/' });
                           navigate('/dashboard'); 
                        }else{
                            alert('Invalid password');
                        }
                    }else{
                        alert('Invalid user Id');
                    }
                })
                .catch(() => alert('Could not reach the server'));
        }
    });

    return (
        <form onSubmit={formik.handleSubmit} className="p-4 bg-light" style={{width:props.width}}>
            <h3 className={`${(props.showTitle===true)?'d-block':'d-none'}`}>User Login</h3>
            <dl>
                <dt>User Id</dt>
                <dd><input type="text" name="user_id" onChange={formik.handleChange} onBlur={formik.handleBlur} /></dd>
                <dd className="text-danger">{formik.touched.user_id && formik.errors.user_id}</dd>
                <dt>Password</dt>
                <dd><input type="password" name="password" onChange={formik.handleChange} onBlur={formik.handleBlur} /></dd>
                <dd className="text-danger">{formik.touched.password && formik.errors.password}</dd>
            </dl>
            <button type="submit" className="btn btn-warning" disabled={formik.isSubmitting}>Login</button>
        </form>
    )
}