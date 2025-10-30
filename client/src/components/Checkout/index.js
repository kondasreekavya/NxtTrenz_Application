import {Component} from 'react'
import {withRouter} from 'react-router-dom'
import Header from '../Header'
import CartContext from '../../context/CartContext'
import './index.css'

class Checkout extends Component {
  state = {
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: ''
    },
    placing: false,
    error: '',
    showSummary: false
  }

  handleChange = (field, value) => {
    this.setState(prev => ({ address: { ...prev.address, [field]: value } }))
  }

  placeOrder = (clearCart) => async (event) => {
    event.preventDefault()
    const { showSummary } = this.state
    // Step 1: show order summary after details are filled
    if (!showSummary) {
      this.setState({ showSummary: true })
      return
    }
    // Step 2: confirm/place order (demo)
    this.setState({ placing: true, error: '' })
    clearCart()
    alert('Order placed successfully! (Demo checkout)')
    this.props.history.replace('/')
  }

  renderForm(address, totalAmount, clearCart) {
    const shipping = totalAmount > 0 ? 49 : 0
    const grandTotal = totalAmount + shipping
    return (
      <form className="checkout-form" onSubmit={this.placeOrder(clearCart)}>
        <h2>Shipping Address</h2>
        <div className="form-row">
          <input placeholder="Street" value={address.street} onChange={e=>this.handleChange('street', e.target.value)} required />
        </div>
        <div className="form-row">
          <input placeholder="City" value={address.city} onChange={e=>this.handleChange('city', e.target.value)} required />
          <input placeholder="State" value={address.state} onChange={e=>this.handleChange('state', e.target.value)} required />
        </div>
        <div className="form-row">
          <input placeholder="ZIP" value={address.zipCode} onChange={e=>this.handleChange('zipCode', e.target.value)} required />
          <input placeholder="Country" value={address.country} onChange={e=>this.handleChange('country', e.target.value)} required />
        </div>
        <div className="totals">
          <div className="total-row"><span>Subtotal</span><span>Rs {totalAmount}/-</span></div>
          <div className="total-row"><span>Shipping</span><span>Rs {shipping}/-</span></div>
          <div className="total-row grand"><span>Total</span><span>Rs {grandTotal}/-</span></div>
        </div>
        <button className="place-order" type="submit" disabled={this.state.placing}>
          {this.state.placing ? 'Placing...' : 'Place Order'}
        </button>
        {this.state.error && <p className="error-text">{this.state.error}</p>}
      </form>
    )
  }

  render() {
    return (
      <CartContext.Consumer>
        {value => {
          const { cartList, removeAllCartItems } = value
          const totalAmount = cartList.reduce((sum, item) => sum + item.price * item.quantity, 0)
          const { address, showSummary } = this.state
          return (
            <>
              <Header />
              <div className="checkout-container">
                {showSummary && (
                  <div className="order-summary">
                    <h2>Order Summary</h2>
                    <ul>
                      {cartList.map(item => (
                        <li key={item.id} className="summary-item">
                          <span>{item.title} x {item.quantity}</span>
                          <span>Rs {item.price * item.quantity}/-</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {this.renderForm(address, totalAmount, removeAllCartItems)}
              </div>
            </>
          )
        }}
      </CartContext.Consumer>
    )
  }
}

export default withRouter(Checkout)


