import {Component} from 'react'
import {Redirect} from 'react-router-dom'
import Header from '../Header'

import './index.css'

class AdminDashboard extends Component {
  state = {
    activeTab: 'products',
    stats: {
      totalUsers: 0,
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0
    },
    loading: false,
    error: '',
    list: []
  }

  componentDidMount() {
    this.checkAuth()
    this.loadStats()
  }

  checkAuth = () => {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || '{}')
    
    if (!token || user.role !== 'admin') {
      this.props.history.replace('/login')
    }
  }

  loadStats = async () => {
    try {
      const token = localStorage.getItem('token')
      
      // Load user stats
      const usersResponse = await fetch('http://localhost:5000/api/users/stats/overview', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const usersData = await usersResponse.json()

      // Load product stats (you can add this endpoint to your backend)
      const productsResponse = await fetch('http://localhost:5000/api/products', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })
      const productsData = await productsResponse.json()

      this.setState({
        stats: {
          totalUsers: usersData.totalUsers || 0,
          totalProducts: productsData.total || 0,
          totalOrders: 0, // Add this endpoint to your backend
          totalRevenue: 0 // Add this endpoint to your backend
        }
      })
    } catch (error) {
      console.error('Error loading stats:', error)
    }
  }

  setLoading = (loading, error = '') => {
    this.setState({ loading, error })
  }

  // PRODUCTS
  handleViewAllProducts = async () => {
    try {
      this.setLoading(true)
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/products?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      this.setState({ list: (data.products || []).map(p => ({ id: p.id, title: p.title, price: p.price, category: p.category })) })
    } catch (e) {
      this.setLoading(false, 'Failed to load products')
      return
    }
    this.setLoading(false)
  }

  handleAddNewProduct = async () => {
    const title = window.prompt('Product title')
    if (!title) return
    const brand = window.prompt('Brand')
    if (!brand) return
    const priceStr = window.prompt('Price (e.g. 99.99)')
    if (!priceStr) return
    const category = window.prompt('Category')
    if (!category) return
    const imageUrl = window.prompt('Image URL (optional, must be a full http/https URL)') || ''
    const primeAns = window.prompt('Mark as Prime Deal? (y/n)', 'n') || 'n'
    const primeDeal = String(primeAns).toLowerCase().startsWith('y')
    const stockStr = window.prompt('Initial stock quantity', '10') || '10'
    const stock = parseInt(stockStr, 10)
    if (Number.isNaN(stock) || stock < 0) { alert('Invalid stock'); return }
    const price = parseFloat(priceStr)
    if (Number.isNaN(price)) { alert('Invalid price'); return }
    try {
      this.setLoading(true)
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ title, brand, price, category, imageUrl: imageUrl || undefined, stock, prime_deal: primeDeal })
      })
      const data = await res.json()
      if (!res.ok) { alert(data.message || 'Failed to create'); this.setLoading(false); return }
      alert('Product created')
      this.handleViewAllProducts()
    } catch (e) {
      this.setLoading(false, 'Failed to create product')
    }
  }

  handleDeleteProduct = async () => {
    const id = window.prompt('Enter Product ID to delete (soft delete)')
    if (!id) return
    if (!window.confirm(`Are you sure you want to delete product #${id}?`)) return
    try {
      this.setLoading(true)
      const token = localStorage.getItem('token')
      const res = await fetch(`http://localhost:5000/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json().catch(()=>({}))
      if (!res.ok) { alert(data.message || 'Failed to delete product'); this.setLoading(false); return }
      alert('Product deleted')
      this.handleViewAllProducts()
    } catch (e) {
      this.setLoading(false, 'Failed to delete product')
    }
  }

  // USERS
  handleViewAllUsers = async () => {
    try {
      this.setLoading(true)
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/users?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      this.setState({ list: (data.users || []).map(u => ({ id: u.id, username: u.username, email: u.email, role: u.role })) })
    } catch (e) {
      this.setLoading(false, 'Failed to load users')
      return
    }
    this.setLoading(false)
  }

  handleUserAnalytics = async () => {
    try {
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/users/stats/overview', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      alert(`Users: ${data.totalUsers}\nActive: ${data.activeUsers}\nAdmins: ${data.adminUsers}`)
    } catch (e) {
      alert('Failed to load user analytics')
    }
  }

  // ORDERS
  handleViewAllOrders = async () => {
    try {
      this.setLoading(true)
      const token = localStorage.getItem('token')
      const res = await fetch('http://localhost:5000/api/orders?limit=100', {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      const data = await res.json()
      this.setState({ list: (data.orders || []).map(o => ({ id: o.id, total: o.total, status: o.status, createdAt: o.createdAt })) })
    } catch (e) {
      this.setLoading(false, 'Failed to load orders')
      return
    }
    this.setLoading(false)
  }

  handleOrderAnalytics = () => {
    const list = this.state.list
    const byStatus = list.reduce((acc, o) => { acc[o.status] = (acc[o.status]||0)+1; return acc }, {})
    alert('Orders by status:\n' + Object.entries(byStatus).map(([k,v])=>`${k}: ${v}`).join('\n'))
  }

  // REVIEWS
  handleViewReviewsForProduct = async () => {
    const productId = window.prompt('Enter Product ID to view reviews')
    if (!productId) return
    try {
      this.setLoading(true)
      const res = await fetch(`http://localhost:5000/api/reviews/product/${productId}`)
      const data = await res.json()
      if (!res.ok) { alert(data.message || 'Failed to load reviews'); this.setLoading(false); return }
      this.setState({ list: (data.reviews || []).map(r => ({ id: r.id, rating: r.rating, comment: r.comment, user: r.user?.username })) })
    } catch (e) {
      this.setLoading(false, 'Failed to load reviews')
      return
    }
    this.setLoading(false)
  }

  handleReviewAnalytics = () => {
    const list = this.state.list
    if (!list.length) { alert('Load reviews first'); return }
    const avg = list.reduce((s, r)=> s + (r.rating||0), 0) / list.length
    alert(`Average rating: ${Math.round(avg*10)/10} from ${list.length} reviews`)
  }

  handleLogout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    this.props.history.replace('/login')
  }

  renderStats = () => {
    const {stats} = this.state
    return (
      <div className="stats-container">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p className="stat-number">{stats.totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Total Products</h3>
          <p className="stat-number">{stats.totalProducts}</p>
        </div>
        <div className="stat-card">
          <h3>Total Orders</h3>
          <p className="stat-number">{stats.totalOrders}</p>
        </div>
        <div className="stat-card">
          <h3>Total Revenue</h3>
          <p className="stat-number">${stats.totalRevenue}</p>
        </div>
      </div>
    )
  }

  renderTabs = () => {
    const {activeTab} = this.state
    return (
      <div className="admin-tabs">
        <button 
          className={`tab-button ${activeTab === 'products' ? 'active' : ''}`}
          onClick={() => this.setState({activeTab: 'products'})}
        >
          Products
        </button>
        <button 
          className={`tab-button ${activeTab === 'users' ? 'active' : ''}`}
          onClick={() => this.setState({activeTab: 'users'})}
        >
          Users
        </button>
        <button 
          className={`tab-button ${activeTab === 'orders' ? 'active' : ''}`}
          onClick={() => this.setState({activeTab: 'orders'})}
        >
          Orders
        </button>
        <button 
          className={`tab-button ${activeTab === 'reviews' ? 'active' : ''}`}
          onClick={() => this.setState({activeTab: 'reviews'})}
        >
          Reviews
        </button>
      </div>
    )
  }

  renderContent = () => {
    const {activeTab} = this.state
    
    switch (activeTab) {
      case 'products':
        return (
          <div className="admin-content">
            <h2>Product Management</h2>
            <p>Manage your product catalog, add new products, update existing ones, and handle inventory.</p>
            <div className="admin-actions">
              <button className="admin-button primary" onClick={this.handleAddNewProduct}>Add New Product</button>
              <button className="admin-button secondary" onClick={this.handleViewAllProducts}>View All Products</button>
              <button className="admin-button danger" onClick={this.handleDeleteProduct}>Delete Product</button>
            </div>
            {this.state.loading && <p>Loading...</p>}
            {this.state.error && <p className="error-text">{this.state.error}</p>}
            {this.state.list.length > 0 && (
              <div className="list-scroll">
                <pre className="list-pre">{JSON.stringify(this.state.list, null, 2)}</pre>
              </div>
            )}
          </div>
        )
      case 'users':
        return (
          <div className="admin-content">
            <h2>User Management</h2>
            <p>View and manage user accounts, roles, and permissions.</p>
            <div className="admin-actions">
              <button className="admin-button primary" onClick={this.handleViewAllUsers}>View All Users</button>
              <button className="admin-button secondary" onClick={this.handleUserAnalytics}>User Analytics</button>
            </div>
            {this.state.loading && <p>Loading...</p>}
            {this.state.error && <p className="error-text">{this.state.error}</p>}
            {this.state.list.length > 0 && (
              <div className="list-scroll">
                <pre className="list-pre">{JSON.stringify(this.state.list, null, 2)}</pre>
              </div>
            )}
          </div>
        )
      case 'orders':
        return (
          <div className="admin-content">
            <h2>Order Management</h2>
            <p>Track and manage customer orders, update order status, and handle shipping.</p>
            <div className="admin-actions">
              <button className="admin-button primary" onClick={this.handleViewAllOrders}>View All Orders</button>
              <button className="admin-button secondary" onClick={this.handleOrderAnalytics}>Order Analytics</button>
            </div>
            {this.state.loading && <p>Loading...</p>}
            {this.state.error && <p className="error-text">{this.state.error}</p>}
            {this.state.list.length > 0 && (
              <div className="list-scroll">
                <pre className="list-pre">{JSON.stringify(this.state.list, null, 2)}</pre>
              </div>
            )}
          </div>
        )
      case 'reviews':
        return (
          <div className="admin-content">
            <h2>Review Management</h2>
            <p>Moderate product reviews, respond to customer feedback, and manage ratings.</p>
            <div className="admin-actions">
              <button className="admin-button primary" onClick={this.handleViewReviewsForProduct}>View Reviews for Product</button>
              <button className="admin-button secondary" onClick={this.handleReviewAnalytics}>Review Analytics</button>
            </div>
            {this.state.loading && <p>Loading...</p>}
            {this.state.error && <p className="error-text">{this.state.error}</p>}
            {this.state.list.length > 0 && (
              <div className="list-scroll">
                <pre className="list-pre">{JSON.stringify(this.state.list, null, 2)}</pre>
              </div>
            )}
          </div>
        )
      default:
        return null
    }
  }

  render() {
    const token = localStorage.getItem('token')
    const user = JSON.parse(localStorage.getItem('user') || '{}')

    if (!token || user.role !== 'admin') {
      return <Redirect to="/login" />
    }

    return (
      <>
        <Header />
        <div className="admin-dashboard">
          <div className="admin-header">
            <h1>Admin Dashboard</h1>
            <p>Welcome back, {user.username}!</p>
            <button className="logout-button" onClick={this.handleLogout}>
              Logout
            </button>
          </div>
          
          {this.renderStats()}
          {this.renderTabs()}
          {this.renderContent()}
        </div>
      </>
    )
  }
}

export default AdminDashboard


