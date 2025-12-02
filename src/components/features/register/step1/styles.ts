import styled from "styled-components";

export const LogoLybber = styled.img`
   width: 150px;
   object-fit: contain;
`;

export const Title = styled.h1`
  text-align: center;
  font-size: 16.5px;
  line-height: 1.35;
  color: #334155;
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
  letter-spacing: 0.01em;
  margin: 4px 0 0;
  padding: 0 10px;
`;

export const ContentBody = styled.div`
   margin-top: 10px;
   display: flex;
   align-items: center;
   flex-direction: column;
`;

export const ViewButton = styled.div`
   margin-top: 20px;
   display: flex;
   flex-direction: row;
   gap: 15px;
`;

export const ContentFooter = styled.div`
   margin-top: 20px;
   display: flex;
   align-items: center;
   justify-content: center;
   flex-direction: column;
`;

export const ButtonSignUp = styled.button`
   display: flex;
   align-items: center;
   flex-direction: row;
   justify-content: center;
   background: none;
   border: none;
   cursor: pointer;
   padding: 0;
   
   &:hover {
      opacity: 0.8;
   }
`;

export const TitleButtonSignUp1 = styled.span`
   font-size: 12px;
   color: #828282;
   font-family: "Montserrat_400Regular";
`;

export const TitleButtonSingUp2 = styled.span`
   font-size: 14px;
   margin-left: 10px;
   color: #828282;
   text-decoration-line: underline;
   font-family: "Montserrat_700Bold";
`;

export const LogoToGoBack = styled.button`
  display: flex;
  flex-direction: row;  
  align-items: center;  
  justify-content: center; 
  width: 100%;
  margin-left: 0px;
  margin-top: 40px;
  background: none;
  border: none;
  cursor: pointer;
  
  &:hover {
     opacity: 0.8;
  }
`;

export const LogoContainer = styled.div`
  margin-left: 10px;  
`;

export const ContentHeader = styled.div`
  width: 100%;
  height: 25%;
  display: columns;
  align-items: center;
  justify-content: center;
  margin-bottom: 2px;
  position: relative;
`;

export const IconToGoBack = styled.button`
  position: absolute;
  left: 16px;
  top: 16px;
  z-index: 1;
  background: none;
  border: none;
  cursor: pointer;
  color: #64748b;
  padding: 3px;
  border-radius: 9999px;
  transition: background-color 120ms ease, color 120ms ease, transform 120ms ease;

  &:hover {
    background-color: rgba(100, 116, 139, 0.08);
    transform: translateX(-1px);
  }
`;
