import { TodoLogin } from "./todo-login";
import { TodoRegister } from "./todo-register";

export function TodoHome(){
    return(
        <div className="d-flex justify-content-center">
            <div className="bg-light rounded p-4 mt-4" style={{width:'500px', height:'530px'}}>
                <ul className="nav nav-tabs">
                    <li className='nav-item '> <a href='#login' data-bs-toggle="tab" className='nav-link active'>User Login</a></li>
                    <li className='nav-item'> <a href='#register' data-bs-toggle="tab" className='nav-link'>New User Register</a></li>
                </ul>
                <div className='tab-content mt-3'>
                    <div className='tab-pane active' id="login">
                        <TodoLogin />
                    </div>
                    <div className='tab-pane' id="register">
                        <TodoRegister />
                    </div>
                </div>
            </div>
        </div>
    )
}