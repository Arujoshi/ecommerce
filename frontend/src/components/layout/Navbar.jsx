import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useAuth, homeFor } from '../../context/AuthContext.jsx'
import { useCart } from '../../context/CartContext.jsx'

const linkCls = ({ isActive }) =>
  `rounded-xl px-3 py-1.5 text-sm font-semibold transition ${
    isActive ? 'bg-white/70 text-violet-600 shadow-sm' : 'text-slate-600 hover:bg-white/50'
  }`

export default function Navbar() {
  const { user, logout, isBuyer, isShopOwner, isAdmin } = useAuth()
  const { count } = useCart()
  const navigate = useNavigate()

  return (
    <header className="sticky top-0 z-40 px-4 pt-4 sm:px-6">
      <nav className="glass-strong mx-auto flex max-w-7xl items-center gap-2 px-4 py-3">
        <Link to={homeFor(user)} className="mr-2 flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-violet-400 to-sky-400 text-lg text-white shadow-md">
            ✦
          </span>
          <span className="heading-gradient hidden text-lg font-extrabold sm:block">
            Lumina Market
          </span>
        </Link>

        <div className="flex flex-1 items-center gap-1 overflow-x-auto">
          {(!user || isBuyer) && (
            <>
              <NavLink to="/" end className={linkCls}>Home</NavLink>
              <NavLink to="/products" className={linkCls}>Shop</NavLink>
              {isBuyer && <NavLink to="/orders" className={linkCls}>My Orders</NavLink>}
            </>
          )}
          {isShopOwner && (
            <>
              <NavLink to="/shop" end className={linkCls}>Dashboard</NavLink>
              <NavLink to="/shop/products" className={linkCls}>Products</NavLink>
              <NavLink to="/shop/orders" className={linkCls}>Orders</NavLink>
            </>
          )}
          {isAdmin && (
            <>
              <NavLink to="/admin" end className={linkCls}>Dashboard</NavLink>
              <NavLink to="/admin/approvals" className={linkCls}>Approvals</NavLink>
              <NavLink to="/admin/users" className={linkCls}>Users</NavLink>
              <NavLink to="/admin/shops" className={linkCls}>Shops</NavLink>
              <NavLink to="/admin/products" className={linkCls}>Products</NavLink>
              <NavLink to="/admin/orders" className={linkCls}>Orders</NavLink>
            </>
          )}
        </div>

        <div className="flex items-center gap-2">
          {(!user || isBuyer) && (
            <Link
              to="/cart"
              className="relative grid h-10 w-10 place-items-center rounded-xl bg-white/60 text-lg transition hover:bg-white/90"
              title="Cart"
            >
              🛍️
              {count > 0 && (
                <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-r from-violet-500 to-sky-500 px-1 text-[11px] font-bold text-white shadow">
                  {count}
                </span>
              )}
            </Link>
          )}
          {user ? (
            <div className="flex items-center gap-2">
              <span className="hidden rounded-xl bg-white/50 px-3 py-1.5 text-sm font-medium text-slate-600 md:block">
                {user.fullName.split(' ')[0]}
                <span className="ml-1.5 rounded-md bg-violet-100 px-1.5 py-0.5 text-[10px] font-bold text-violet-500">
                  {user.role.replace('_', ' ')}
                </span>
              </span>
              <button
                onClick={() => { logout(); navigate('/') }}
                className="btn-ghost !px-3 !py-1.5 text-sm"
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link to="/login" className="btn-ghost !px-3 !py-1.5 text-sm">Sign in</Link>
              <Link to="/register" className="btn-gradient !px-3 !py-1.5 text-sm">Join</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  )
}
