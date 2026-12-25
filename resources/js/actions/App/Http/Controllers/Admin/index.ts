import UserController from './UserController'
import LoginLogController from './LoginLogController'
import AboutController from './AboutController'
const Admin = {
    UserController: Object.assign(UserController, UserController),
LoginLogController: Object.assign(LoginLogController, LoginLogController),
AboutController: Object.assign(AboutController, AboutController),
}

export default Admin