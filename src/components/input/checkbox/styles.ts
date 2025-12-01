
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
`;

export const Box = styled.div<{ checked: boolean }>`
   width: 20px;
   height: 20px;
   border-radius: 6px;
   border: 1.5px solid ${({ checked }) =>
      checked ? "#63c733" : "#BDBDBD"};
   background-color: ${({ checked }) =>
      checked ? "#63c733" : "transparent"};
   display: flex;
   justify-content: center;
   align-items: center;
   flex-shrink: 0;
`;

export const Label = styled.span`
   flex: 1;
   word-wrap: break-word;
   white-space: normal;
   
   font-family: "Montserrat_400Regular";
   font-size: 12px;
   color: "#828282";
   
   width: 100%;
   
   strong {
      font-weight: bold;
   }
`;