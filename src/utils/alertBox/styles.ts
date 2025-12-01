import styled, { css } from "styled-components";
import type { IAlertBoxVariant } from ".";

export const AlertBoxContainer = styled.div<{ variant: IAlertBoxVariant }>`
   margin-top: 10px;
   flex-direction: row;
   align-items: center;
   gap: 8px;
   padding: 6px 10px;
   border-width: 3px;
   border-radius: 10px;
   display: flex;
   ${({ variant }) => {
     return css`
         background-color: ${variant.backgroundColor};
         border: ${variant.borderColor};
      `;
   }};
`;

export const AlertBoxMessage = styled.span`
   font-weight: 500;
   flex: 1;
   color: #000000;
   opacity: 0.4;
`;
