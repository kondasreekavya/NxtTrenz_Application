import {Component} from 'react'
import Cookies from 'js-cookie'
import {withRouter} from 'react-router-dom'

import './index.css'

class RegisterForm extends Component {
  state = {
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    showSubmitError: false,
    errorMsg: '',
    isLoading: false,
  }

  componentDidMount() {
    this._isMounted = true
  }

  componentWillUnmount() {
    this._isMounted = false
  }

  onChangeUsername = event => {
    this.setState({username: event.target.value})
  }

  onChangeEmail = event => {
    this.setState({email: event.target.value})
  }

  onChangePassword = event => {
    this.setState({password: event.target.value})
  }

  onChangeConfirmPassword = event => {
    this.setState({confirmPassword: event.target.value})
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
    console.log('Register form submitted') // Debug log
    
    this.setState({ isLoading: true, showSubmitError: false })
    
    const {username, email, password, confirmPassword} = this.state

    // Validate passwords match
    if (password !== confirmPassword) {
      this.onSubmitFailure('Passwords do not match')
      this.setState({ isLoading: false })
      return
    }

    const userDetails = {username, email, password}
    console.log('Attempting registration with:', userDetails) // Debug log
    
    try {
      const url = 'http://localhost:5000/api/auth/register'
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
        console.log('Registration successful, redirecting...') // Debug log
        this.onSubmitSuccess(data.jwt_token, data.user)
      } else {
        console.log('Registration failed:', data.message) // Debug log
        this.onSubmitFailure(data.message || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error) // Debug log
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

  renderConfirmPasswordField = () => {
    const {confirmPassword} = this.state

    return (
      <>
        <label className="input-label" htmlFor="confirmPassword">
          CONFIRM PASSWORD
        </label>
        <input
          type="password"
          id="confirmPassword"
          className="password-input-field"
          value={confirmPassword}
          onChange={this.onChangeConfirmPassword}
          placeholder="Confirm Password"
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

  renderEmailField = () => {
    const {email} = this.state

    return (
      <>
        <label className="input-label" htmlFor="email">
          EMAIL
        </label>
        <input
          type="email"
          id="email"
          className="username-input-field"
          value={email}
          onChange={this.onChangeEmail}
          placeholder="Email"
        />
      </>
    )
  }

  render() {
    const {showSubmitError, errorMsg} = this.state

    return (
      <div className="login-form-container">
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
          className="login-website-logo-mobile-img"
          alt="website logo"
        />
        <img
          src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-login-img.png"
          className="login-img"
          alt="website login"
        />
        <form className="form-container" onSubmit={this.submitForm}>
          <img
            src="https://assets.ccbp.in/frontend/react-js/nxt-trendz-logo-img.png"
            className="login-website-logo-desktop-img"
            alt="website logo"
          />
          <h1 className="form-title">Create Account</h1>
          <div className="input-container">{this.renderUsernameField()}</div>
          <div className="input-container">{this.renderEmailField()}</div>
          <div className="input-container">{this.renderPasswordField()}</div>
          <div className="input-container">{this.renderConfirmPasswordField()}</div>
          <button type="submit" className="login-button" disabled={this.state.isLoading}>
            {this.state.isLoading ? 'Registering...' : 'Register'}
          </button>
          {showSubmitError && <p className="error-message">*{errorMsg}</p>}
          <p className="login-link">
            Already have an account? <a href="/login">Login here</a>
          </p>
        </form>
      </div>
    )
  }
}

export default withRouter(RegisterForm)
