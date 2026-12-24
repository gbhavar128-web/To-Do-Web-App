import { createBrowserRouter } from "react-router-dom";
import App from "../App";
import { TodoHome } from "../component/todo-home";
import { TodoLogin } from "../component/todo-login";
import { TodoRegister } from "../component/todo-register";
import { TodoDashboard } from "../component/todo-dashboard";

const router = createBrowserRouter([
    {
        path:"/",
        element:<App/>,
        children:[
            {
           index:true,
           element:<TodoHome />
            },
            {
                path:'login',
                element:<TodoLogin width="300px" showTitle={true} />
            },
            {
                path:'register',
                element:<TodoRegister />
            },
            {
                path:'dashboard',
                element:<TodoDashboard />
            }
        ]
    }
])
export default router;