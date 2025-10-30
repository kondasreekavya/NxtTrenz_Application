import {Component} from 'react'
import Cookies from 'js-cookie'
import {withRouter} from 'react-router-dom'

import './index.css'

class LoginForm extends Component {
  state = {
    username: '',
    password: '',
    showSubmitError: false,
    errorMsg: '',
    isLoading: false,
  }

  componentDidMount() {
    this._isMounted = true
    document.body.classList.add('login-page')
  }

  componentWillUnmount() {
    this._isMounted = false
    document.body.classList.remove('login-page')
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onSubmitSuccess = (jwtToken, user) => {
    const {history} = this.props

    // Store token and user info in localStorage
    localStorage.setItem('token', jwtToken)
    localStorage.setItem('user', JSON.stringify(user))
    
    // Also store in cookies for backward compatibility
    Cookies.set('jwt_token', jwtToken, {
      expires: 30,
    })

    // Redirect based on user role
    if (user.role === 'admin') {
      history.replace('/admin')
    } else {
      history.replace('/')
    }
  }

  onSubmitFailure = errorMsg => {
    if (this._isMounted) {
      this.setState({showSubmitError: true, errorMsg})
    }
  }

  submitForm = async event => {
    event.preventDefault()
    console.log('Login form submitted') // Debug log
    
    this.setState({ isLoading: true, showSubmitError: false })
    
    const {username, password} = this.state
    const userDetails = {username, password}
    
    console.log('Attempting login with:', userDetails) // Debug log
    
    try {
      const url = 'http://localhost:5000/api/auth/login'
      const options = {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(userDetails),
      }
      
      console.log('Making request to:', url) // Debug log
      const response = await fetch(url, options)
      console.log('Response status:', response.status) // Debug log
      
      const data = await response.json()
      console.log('Response data:', data) // Debug log
      
      if (response.ok === true) {
        console.log('Login successful, redirecting...') // Debug log
        this.onSubmitSuccess(data.jwt_token, data.user)
      } else {
        console.log('Login failed:', data.message) // Debug log
        this.onSubmitFailure(data.message || 'Login failed')
      }
    } catch (error) {
      console.error('Login error:', error) // Debug log
      this.onSubmitFailure('Network error: ' + error.message + '. Make sure the backend server is running on port 5000.')
    } finally {
      if (this._isMounted) {
        this.setState({ isLoading: false })
      }
    }
  }

  renderPasswordField = () => {
    const {password} = this.state

    return (
      <>
        <label className="input-label" htmlFor="password">
          PASSWORD
        </label>
        <input
          type="password"
          id="password"
          className="password-input-field"
          value={password}
          onChange={this.onChangePassword}
          placeholder="Password"
        />
      </>
    )
  }

  renderUsernameField = () => {
    const {username} = this.state

    return (
      <>
        <label className="input-label" htmlFor="username">
          USERNAME
        </label>
        <input
          type="text"
          id="username"
          className="username-input-field"
          value={username}
          onChange={this.onChangeUsername}
          placeholder="Username"
        />
      </>
    )
  }

  render() {
    const {showSubmitError, errorMsg} = this.state

    return (
      <div className="login-form-container">
        <div className="login-image-side">
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-login-img.png"
          className="login-img"
          alt="website login"
        />
        </div>
        <div className="login-form-side">
        <form className="form-container" onSubmit={this.submitForm}>
          <img
            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
            className="login-website-logo-desktop-img"
            alt="website logo"
          />
          <div className="input-container">{this.renderUsernameField()}</div>
          <div className="input-container">{this.renderPasswordField()}</div>
          <button type="submit" className="login-button" disabled={this.state.isLoading}>
            {this.state.isLoading ? 'Logging in...' : 'Login'}
          </button>
          {showSubmitError && <p className="error-message">*{errorMsg}</p>}
          <p className="login-link">
            Don't have an account? <a href="/register">Register here</a>
          </p>
        </form>
      </div>
      </div>
    )
  }
}

export default withRouter(LoginForm)
