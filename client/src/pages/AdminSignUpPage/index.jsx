import React from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router-dom'
import { useDispatch } from 'react-redux'
import { registerUser } from '../../redux/thunkFunctions'
import './stylesheet/AdminSignUp.css'

const SignUp = () => {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ mode: 'onChange' })
  const dispatch = useDispatch()
  const navigate = useNavigate()

  const onSubmit = ({ email, login_id, name, password, image }) => {
    const body = {
      email,
      login_id,
      name,
      password,
      image: `https://via.placeholder.com/600x400?text=no+user+image`,
    }
    try {
      dispatch(registerUser(body))
      navigate('/login')
      reset()
    } catch (err) {
      console.error(err)
    }
  }

  const userEmail = {
    required: '필수 필드입니다.',
  }
  const userId = {
    required: '필수 필드입니다.',
  }
  const userName = {
    required: '필수 필드입니다.',
  }
  const userPassword = {
    required: '필수 필드입니다.',
    minLength: {
      value: 6,
      message: '최소 6자입니다.',
    },
  }

  return (
    <div className="signup-page-container">
      <div className="signup-card">
        <div className="signup-heading">Admin Sign Up</div>
        <form onSubmit={handleSubmit(onSubmit)} className="signup-form">
          <div className="signup-input-group">
            <input
              type="text"
              placeholder="이메일을 입력하세요."
              className="signup-input"
              {...register('email', userEmail)}
            />
            {errors?.email && (
              <div className="signup-error-text">
                <span>{errors.email.message}</span>
              </div>
            )}
          </div>

          <div className="signup-input-group">
            <input
              type="text"
              placeholder="아이디를 입력하세요."
              className="signup-input"
              {...register('login_id', userId)}
            />
            {errors?.login_id && (
              <div className="signup-error-text">
                <span>{errors.login_id.message}</span>
              </div>
            )}
          </div>

          <div className="signup-input-group">
            <input
              type="text"
              placeholder="이름을 입력하세요."
              className="signup-input"
              {...register('name', userName)}
            />
            {errors?.name && (
              <div className="signup-error-text">
                <span>{errors.name.message}</span>
              </div>
            )}
          </div>

          <div className="signup-input-group">
            <input
              type="password"
              placeholder="비밀번호를 입력하세요."
              className="signup-input"
              {...register('password', userPassword)}
            />
            {errors?.password && (
              <div className="signup-error-text">
                <span>{errors.password.message}</span>
              </div>
            )}
          </div>

          <div className="signup-input-group">
            <button className="signup-submit-button" type="submit">
              회원가입
            </button>
          </div>
        </form>
        <p className="signup-text-center signup-margin-bottom-5">
          아이디가 있다면?
          <a href="/login" className="signup-link-blue">
            {' '}
            로그인
          </a>
        </p>
      </div>
    </div>
  )
}

export default SignUp
