import {Component} from 'react'
import {Route, Switch, Redirect} from 'react-router-dom'

import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import Home from './components/Home'
import Products from './components/Products'
import ProductItemDetails from './components/ProductItemDetails'
import Cart from './components/Cart'
import AdminDashboard from './components/AdminDashboard'
import NotFound from './components/NotFound'
import ProtectedRoute from './components/ProtectedRoute'
import AdminRoute from './components/AdminRoute'
import CartContext from './context/CartContext'
import apiService from './services/api'

import './App.css'

class App extends Component {
  state = {
    cartList: [],
  }

  componentDidMount() {
    this.hydrateCartFromBackend()
  }

  hydrateCartFromBackend = async () => {
    try {
      const res = await apiService.getCart()
      const mapped = (res.cart_items || []).map(item => ({
        id: item.product.id, // keep id as productId for UI compatibility
        cartItemId: item.id,
        title: item.product.title,
        brand: item.product.brand,
        price: parseFloat(item.product.price),
        imageUrl: item.product.image_url || item.product.imageUrl,
        quantity: item.quantity,
      }))
      this.setState({ cartList: mapped })
    } catch (e) {
      // on failure, keep local cart empty (user not logged in or server down)
      this.setState({ cartList: [] })
    }
  }

  removeAllCartItems = async () => {
    try { await apiService.clearCart() } catch (e) {}
    this.setState({cartList: []})
  }

  incrementCartItemQuantity = async productId => {
    const { cartList } = this.state
    const item = cartList.find(ci => ci.id === productId)
    if (!item) return
    const newQty = item.quantity + 1
    try { await apiService.updateCartItem(item.cartItemId, newQty) } catch (e) {}
    this.hydrateCartFromBackend()
  }

  decrementCartItemQuantity = async productId => {
    const {cartList} = this.state
    const item = cartList.find(ci => ci.id === productId)
    if (!item) return
    if (item.quantity > 1) {
      const newQty = item.quantity - 1
      try { await apiService.updateCartItem(item.cartItemId, newQty) } catch (e) {}
      this.hydrateCartFromBackend()
    } else {
      this.removeCartItem(productId)
    }
  }

  removeCartItem = async productId => {
    const {cartList} = this.state
    const item = cartList.find(ci => ci.id === productId)
    if (!item) return
    try { await apiService.removeFromCart(item.cartItemId) } catch (e) {}
    this.hydrateCartFromBackend()
  }

  addCartItem = async product => {
    const qty = product.quantity || 1
    try {
      await apiService.addToCart(product.id, qty)
      this.hydrateCartFromBackend()
    } catch (e) {
      alert(e.message || 'Failed to add to cart. Please login and try again.')
    }
  }

  render() {
    const {cartList} = this.state

    return (
      <CartContext.Provider
        value={{
          cartList,
          addCartItem: this.addCartItem,
          removeCartItem: this.removeCartItem,
          incrementCartItemQuantity: this.incrementCartItemQuantity,
          decrementCartItemQuantity: this.decrementCartItemQuantity,
          removeAllCartItems: this.removeAllCartItems,
        }}
      >
        <Switch>
          <Route exact path="/login" component={LoginForm} />
          <Route exact path="/register" component={RegisterForm} />
          <ProtectedRoute exact path="/" component={Home} />
          <ProtectedRoute exact path="/products" component={Products} />
          <ProtectedRoute
            exact
            path="/products/:id"
            component={ProductItemDetails}
          />
          <ProtectedRoute exact path="/cart" component={Cart} />
          <AdminRoute exact path="/admin" component={AdminDashboard} />
          <Route path="/not-found" component={NotFound} />
          <Redirect to="not-found" />
        </Switch>
      </CartContext.Provider>
    )
  }
}

export default App
