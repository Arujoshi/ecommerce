import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from 'react'
import { useAuth } from './AuthContext.jsx'

const CartContext = createContext(null)

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { product, quantity } = action
      const existing = state.find((i) => i.productId === product.id)

      if (existing) {
        return state.map((i) =>
          i.productId === product.id
            ? {
                ...i,
                quantity: Math.min(
                  i.quantity + quantity,
                  product.stock,
                ),
              }
            : i,
        )
      }

      return [
        ...state,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          stock: product.stock,
          shopName: product.shopName,
          quantity: Math.min(quantity, product.stock),
        },
      ]
    }

    case 'SET_QTY':
      return state.map((i) =>
        i.productId === action.productId
          ? {
              ...i,
              quantity: Math.max(
                1,
                Math.min(action.quantity, i.stock),
              ),
            }
          : i,
      )

    case 'REMOVE':
      return state.filter(
        (i) => i.productId !== action.productId,
      )

    case 'CLEAR':
      return []

    case 'LOAD':
      return action.items

    default:
      return state
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()

  const [items, dispatch] = useReducer(reducer, [])

  /*
   * Load the cart belonging to the currently
   * logged-in user.
   */
  useEffect(() => {
    if (!user?.id) {
      dispatch({
        type: 'LOAD',
        items: [],
      })
      return
    }

    const cartKey = `cart_${user.id}`

    try {
      const savedCart =
        JSON.parse(localStorage.getItem(cartKey)) || []

      dispatch({
        type: 'LOAD',
        items: savedCart,
      })
    } catch {
      dispatch({
        type: 'LOAD',
        items: [],
      })
    }
  }, [user?.id])

  /*
   * Save the cart only under the current
   * user's cart key.
   */
  useEffect(() => {
    if (!user?.id) return

    const cartKey = `cart_${user.id}`

    localStorage.setItem(
      cartKey,
      JSON.stringify(items),
    )
  }, [items, user?.id])

  const value = useMemo(() => {
    const count = items.reduce(
      (n, i) => n + i.quantity,
      0,
    )

    const total = items.reduce(
      (sum, i) => sum + i.price * i.quantity,
      0,
    )

    return {
      items,
      count,
      total,

      add: (product, quantity = 1) =>
        dispatch({
          type: 'ADD',
          product,
          quantity,
        }),

      setQty: (productId, quantity) =>
        dispatch({
          type: 'SET_QTY',
          productId,
          quantity,
        }),

      remove: (productId) =>
        dispatch({
          type: 'REMOVE',
          productId,
        }),

      clear: () =>
        dispatch({
          type: 'CLEAR',
        }),
    }
  }, [items])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
