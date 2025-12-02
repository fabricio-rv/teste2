import styled from "styled-components";

export const Title = styled.h1`
   text-align: center;
   font-size: 18px;
   margin-top: 20px;
   color: #1f2937;
   font-family: "Montserrat", sans-serif;
   font-weight: 600;
`;

export const Subtitle = styled.h2`
   text-align: center;
   font-size: 18px;
   margin-top: 12px;
   color: #FFFFFF;
   font-family: "Montserrat", sans-serif;
   font-weight: 600;
`;

export const Container = styled.div`
   flex: 1;
   padding: 14px;
   display: flex;
   flex-direction: column;
`;

export const ContentBody = styled.div<{ onlyGap?: boolean }>`
  display: flex;
  flex-direction: column;
  gap: 18px;
  width: 100%;
  align-items: stretch;
  font-family: "Montserrat", sans-serif;
`;

export const ContentFooter = styled.div`
  padding-top: 16px;
  justify-content: flex-end;
  display: flex;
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

export const ContentCheckBox = styled.div`
   gap: 12px;
   justify-content: start;
   white-space: pre-wrap;
   width: 100%;
   display: flex;
   flex-direction: column;
`;

export const PixContainer = styled.div`
  background-color: #FFFFFF;
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 150px;
  align-items: center;
  width: 100%;
  display: flex;
  flex-direction: column;
`;

export const PixTitle = styled.h3`
  color: "#000000";
  font-size: 14px;
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
  margin-bottom: 15px;
`;

export const QrCodeContainer = styled.div`
  padding: 10px;
  background-color: #FFFFFF;
  margin-bottom: 20px;
`;

export const ChavePixText = styled.span`
  color: "#000000";
  font-size: 12px;
  font-family: "Montserrat", sans-serif;
  font-weight: 400;
  flex-shrink: 1;
`;

export const CopyButton = styled.button`
  flex-direction: row;
  align-items: center;
  display: flex;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
`;

export const PixInstructionText = styled.p`
  color: "#000000";
  margin-bottom: 10px;
  font-size: 12px;
  font-family: "Montserrat", sans-serif;
  font-weight: 400;
  text-align: center;
`;

export const SuccessMessage = styled.p`
  font-size: 16px;
  color: #FFFFFF;
  text-align: center;
  margin-top: 20px;
  padding: 0 20px;
`;

export const ContentHeader = styled.div`
  width: 100%;
  padding: 20px 24px 0;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const HeaderTop = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-bottom: 24px;
`;

export const LogoToGoBack = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  position: absolute;
`;

export const BackArrow = styled.span`
  font-size: 50px;
  color: #ffffff;
  font-weight: bold;
  line-height: 1;
  
  &:hover {
    opacity: 0.8;
  }
`;

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  flex: 1;
`;

export const LogoLybber = styled.img`
  width: 150px;
  height: auto;
`;

export const PaymentWrapper = styled.div`
  width: 100%;
  max-width: 720px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 18px;
  font-family: "Montserrat", sans-serif;
`;
