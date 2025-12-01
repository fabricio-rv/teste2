import styled, { css, keyframes } from "styled-components";

const spin = keyframes`
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
`;

export const LoadingSpinner = styled.div`
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  width: 20px;
  height: 20px;
  animation: ${spin} 1s linear infinite;
  margin-right: 8px;
`;

export interface ContainerProps {
  isLoading: boolean;
  isDisabled: boolean;
}

export const Container = styled.button<ContainerProps>`
   width: 99%;
   height: 50px;
   display: flex;
   align-items: center;
   justify-content: center;
   border-radius: 10px;
   border: none;
   cursor: ${({ isDisabled }) => (isDisabled ? "not-allowed" : "pointer")};
   transition: all 0.2s ease-in-out;
   font-family: "Montserrat", sans-serif;
   font-weight: 600;
   font-size: 18px;
   
   &:focus {
      outline: none;
   }
   
   &:hover {
      ${({ isDisabled, isLoading }) =>
        !isDisabled &&
        !isLoading &&
        css`
         transform: translateY(-1px);
         box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);
      `}
   }

   &:active {
      ${({ isDisabled, isLoading }) =>
        !isDisabled &&
        !isLoading &&
        css`
         transform: translateY(0);
      `}
   }

   ${({ isDisabled, isLoading }) => {
     if (isDisabled)
       return css`
            opacity: 0.5;
            cursor: not-allowed;
         `;

     if (isLoading)
       return css`
            opacity: 0.8;
            cursor: wait;
         `;
   }}
`;

export const Content = styled.div`
   display: flex;
   flex-direction: row;
   align-items: center;
   justify-content: center;
   gap: 8px;
`;

export const Title = styled.span`
   font-size: 18px;
   font-family: "Montserrat", sans-serif;
   font-weight: 600;
   margin: 0;
`;
