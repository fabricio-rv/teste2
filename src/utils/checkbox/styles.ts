import styled from "styled-components";

export const Container = styled.div`
   display: flex;
   flex-direction: row;
   align-items: center;
   gap: 12px;
   cursor: pointer;
   user-select: none;
   
   &:hover {
      opacity: 0.8;
   }
   
   transition: opacity 0.2s;
`;

export const Box = styled.div<{ checked: boolean }>`
   width: 20px;
   height: 20px;
   border-radius: 6px;
   border: 1.5px solid ${({ checked }) => (checked ? "#63c733" : "#BDBDBD")};
   background-color: ${({ checked }) => (checked ? "#63c733" : "transparent")};
   display: flex;
   justify-content: center;
   align-items: center;
   
   transition: all 0.2s;
`;

export const Label = styled.span`
   flex: 1;
   font-family: var(--font-roboto, Roboto, sans-serif);
   font-size: 14px;
   color: hsl(var(--foreground));
   line-height: 1.5;
   font-weight: 400;
`;
