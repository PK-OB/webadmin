import React from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { loginUser } from '../../redux/thunkFunctions'
import './stylesheet/AdminLogin.css'
import AI from '../../assets/icons/AI'
import Keeper from '../../assets/icons/Keeper'
import Vector from '../../assets/icons/Vector'
import SmallVector from '../../assets/icons/SmallVector'

const Login = () => {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm({ mode: 'onChange' })
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const onSubmit = ({ login_id, password }) => {
    const body = { login_id, password }
    try {
      dispatch(loginUser(body))
      navigate('/')
      reset()
    } catch (err) {
      console.log(err)
    }
  }

  const userId = {
    required: '필수 필드입니다.',
  }
  const userPassword = {
    required: '필수 필드입니다.',
    minLength: {
      value: 6,
      message: '6자 이상 입력해주세요',
    },
  }

  return (
    <div className="login-page-container">
      <div className="circle circle1"></div>
      <div className="circle circle2"></div>
      <div className="circle circle3"></div>
      <div className="circle circle4"></div>
      <div className="a"></div>

      <div className="login-card">
        {/* 중앙에 배치할 아이콘들 */}
        <div className="login-heading">
          <div className="ai">
            <div className="vector">
              <div className="small-vector">
                <SmallVector />
              </div>
              <Vector />
            </div>
            <AI />
          </div>
        </div>

        {/* Keeper 아이콘 */}
        <div className="login-heading">
          <Keeper />
        </div>

        {/* 로그인 폼 */}
        <form onSubmit={handleSubmit(onSubmit)} className="login-form">
          <div className="login-input-group">
            <input
              type="text"
              className="login-input"
              placeholder="아이디"
              {...register('login_id', userId)}
            />
            {errors?.login_id && (
              <div className="login-error-text">
                <span>{errors.login_id.message}</span>
              </div>
            )}
          </div>

          <div className="login-input-group">
            <input
              type="password"
              className="login-input"
              placeholder="비밀번호"
              {...register('password', userPassword)}
            />
            {errors?.password && (
              <div className="login-error-text">
                <span>{errors.password.message}</span>
              </div>
            )}
          </div>

          <div className="login-input-group">
            <button className="login-submit-button" type="submit">
              로그인
            </button>
          </div>

          <div className="down leftCircle"></div>
          <div className="down rightCircle"></div>
          <div className="down centerCircle"></div>
        </form>
      </div>
    </div>
  )
}

export default Login
