import styled, { css } from "styled-components";
import type { IAlertBoxVariant } from ".";

export const AlertBoxContainer = styled.div<{ variant: IAlertBoxVariant }>`
   display: flex;
   flex-direction: row;
   align-items: center;
   gap: 8px;
   padding: 6px 10px;
   border-radius: 10px;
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
   font-size: 14px;
   line-height: 1.4;
`;
