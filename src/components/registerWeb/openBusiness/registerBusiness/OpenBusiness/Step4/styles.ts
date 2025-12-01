

import styled from "styled-components";

export const Content = styled.div`
   flex: 1;
   padding: 4px 8px;
`;

export const IconToGoBack = styled.button`
  position: absolute;
  left: 16px;
  top: 16px;
  z-index: 1;
  margin-bottom: 20px;
  background: none;
  border: none;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const Container = styled.div`
   flex: 1;
   padding: 14px;
   display: flex;
   flex-direction: column;
   min-height: 100vh;
`;

export const ContentHeader = styled.div`
   width: 100%;
   align-items: center;
   position: relative;
   display: flex;
   justify-content: center;
`;

export const LogoToGoBack = styled.div`
  display: flex;
  flex-direction: row;  
  align-items: center;  
  justify-content: center; 
  width: 100%;
  margin-left: 0px;
  margin-top: 40px;
`;

export const Title = styled.h1`
   text-align: center;
   font-size: 18px;
   margin-top: 20px;
   color: #FFFFFF;
   font-family: "Montserrat", sans-serif;
   font-weight: 700;
`;

export const LogoContainer = styled.div`
  margin-left: 10px;  
`;

export const LogoLybber = styled.img`
   width: 200px;
   height: 60px;
   margin-left: 10px;
`;

export const ContentFooter = styled.div`
   margin-top: 20px;
   align-items: center;
   justify-content: center;
   padding: 0 10px;
   display: flex;
   flex-direction: column;
`;

export const Subtitle = styled.p`
   text-align: center;
   font-size: 12px;
   margin-top: 12px;
   color: #FFFFFF;
   font-family: "Montserrat", sans-serif;
   font-weight: 700;
`;

export const CentralizedText = styled.p`
  color: #FFFFFF;
  font-size: 16px;
  text-align: center;
  margin-top: 24px;
  line-height: 24px;
  padding: 0 16px;
  font-family: "Montserrat", sans-serif;
`;

export const ContentBody = styled.div`
   margin-top: 30px;
   align-items: center;
   gap: 10px;
   display: flex;
   flex-direction: column;
`;