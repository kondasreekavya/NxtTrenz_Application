import {Redirect, Route} from 'react-router-dom'

const AdminRoute = props => {
  const token = localStorage.getItem('token')
  const user = JSON.parse(localStorage.getItem('user') || '{}')

  if (!token) {
    return <Redirect to="/login" />
  }

  if (user.role !== 'admin') {
    return <Redirect to="/" />
  }

  return <Route {...props} />
}

export default AdminRoute


