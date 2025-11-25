import { toast, ToastContainer } from 'react-toastify';
import styled from 'styled-components';

export const StyledToast = styled(ToastContainer)`
  margin-top: 10%; /* 부모 높이가 600px인 경우 기준 */
  .Toastify__toast {
    background-color: #54856c;
    color: #ffffff; /* white */
  }
  .Toastify__toast--info {
    background-color: #54856c;
    color: #ffffff; /* white */
  }
  .Toastify__toast--error {
    background-color: #54856c;
    color: #d1180b; /* red */
  }
`;

export const Toast = {
  info: (message, defaultToastOption = {}) => {
    toast.info(message, {
      ...defaultToastOption,
      icon: false,
    });
  },
  error: (message, defaultToastOption = {}) => {
    toast.error(message, {
      ...defaultToastOption,
      icon: false,
    });
  },
};