import React, { useEffect } from 'react'
import {
  Outlet,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { authUser } from './redux/thunkFunctions'
import ProtectedRoutes from './components/ProtectedRoutes'
import NotAuthRoutes from './components/NotAuthRoutes'
import Header from './layout/Header/Header'
import Login from './pages/AdminLoginPage/index'
import SignUp from './pages/AdminSignUpPage/index'
import Home from './pages/MainPage/index'
import UserInfo from './pages/UserInfo/index'
import About from './pages/AboutPage/index'
import FarmInfo from './pages/FarmInfoPage/index'
import { StyledToast } from './components/StyledToast'
import './App.css'
import 'react-toastify/dist/ReactToastify.css'

const Layout = () => {
  return (
    <div className="layout">
      <Header />
      <StyledToast
        position="bottom-right"
        theme="light"
        hideProgressBar={true}
        pauseOnHover
        autoClose={2000}
      />
      <Outlet />
    </div>
  )
}

const App = () => {
  const dispatch = useDispatch()
  const isAuth = useSelector((state) => state.Admin?.isAuth)
  const { pathname } = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    if (isAuth) {
      dispatch(authUser())
    } else {
      navigate('/login')
    }
  }, [isAuth, pathname, dispatch, navigate])

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Home />} />

        {/* 로그인 경로 */}
        <Route element={<ProtectedRoutes isAuth={isAuth} />}>
          <Route path="/about" element={<About />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/userinfo" element={<UserInfo />} />
          <Route path="/farminfo" element={<FarmInfo />} />
        </Route>

        {/* 비 로그인 경로 */}
        <Route element={<NotAuthRoutes isAuth={isAuth} />}>
          {/* <Route path="/signup" element={<SignUp />} /> */}
          <Route path="/login" element={<Login />} />
        </Route>
      </Route>
    </Routes>
  )
}

export default App
