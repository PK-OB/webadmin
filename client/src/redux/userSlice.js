import { createSlice } from '@reduxjs/toolkit'
import { registerUser, authUser, loginUser, logoutUser } from './thunkFunctions'
import { Toast } from '../components/StyledToast'

const initialState = {
  userData: {
    id: '',
    email: '',
    login_id: '',
    name: '',
  },
  isAuth: false,
  isLoading: false,
  error: '',
}

const userSlice = createSlice({
  name: 'Admin',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true
      })
      .addCase(registerUser.fulfilled, (state) => {
        state.isLoading = false
        Toast.info('관리자 가입에 성공했습니다.')
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        Toast.error(action.payload)
      })

      .addCase(loginUser.pending, (state) => {
        state.isLoading = true
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.userData = action.payload
        state.isAuth = true
        localStorage.setItem('access_token', action.payload.access_token)
        Toast.info('로그인에 성공하였습니다.')
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        Toast.error(action.payload)
      })

      .addCase(authUser.pending, (state) => {
        state.isLoading = true
      })
      .addCase(authUser.fulfilled, (state, action) => {
        state.isLoading = false
        state.userData = action.payload
        state.isAuth = true
      })
      .addCase(authUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        state.userData = initialState.userData
        state.isAuth = false
      })

      .addCase(logoutUser.pending, (state) => {
        state.isLoading = true
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isLoading = false
        state.userData = initialState.userData
        state.isAuth = false
        localStorage.removeItem('access_token')
        Toast.info('로그아웃 되었습니다.')
      })
      .addCase(logoutUser.rejected, (state, action) => {
        state.isLoading = false
        state.error = action.payload
        Toast.error(action.payload)
      })
  },
})

export default userSlice.reducer
