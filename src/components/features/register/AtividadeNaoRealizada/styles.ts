import styled from "styled-components";

export const Content = styled.div`
   flex: 1;
   padding: 1px 0px;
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
  padding: 0;
`;

export const Container = styled.div`
   flex: 1;
   padding: 1px;
`;

export const Title = styled.h1`
   text-align: center;
   font-size: 18px;
   margin-top: 14px;
   margin-bottom: -5px;
   color: #0f172a;
   font-family: "Montserrat", sans-serif;
   font-weight: 700;
`;

export const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 24px;
`;

export const ContentHeader = styled.div`
   width: 100%;
   align-items: center;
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
  padding: 0;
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
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const Subtitle = styled.h2`
   text-align: center;
   font-size: 12px;
   margin-top: 12px;
   color: #0f172a;
   font-family: "Montserrat", sans-serif;
   font-weight: 700;
`;

export const CentralizedText = styled.p`
  color: #0f172a;
  font-size: 16px;
  text-align: left;
  margin-top: 24px;
  line-height: 24px;
  padding: 0 0px;
`;

export const ContentBody = styled.div`
   margin-top: 30px;
   align-items: center;
   gap: 10px;
   display: flex;
   flex-direction: column;
`;
