import styled, { css } from "styled-components";

export const LogoLybber = styled.img`
   width: 200px;
   height: 60px;
   margin-left: 10px;
   margin-top: 100px;
`;

export const Title = styled.h1`
   text-align: center;
   font-size: 18px;
   margin-top: 20px;
   color: #FFFFFF;
   font-family: "Montserrat_700Bold", sans-serif;
`;

export const Subtitle = styled.h2`
   text-align: center;
   font-size: 18px;
   margin-top: 12px;
   color: #FFFFFF;
   font-family: "Montserrat_700Bold", sans-serif;
`;

export const Container = styled.div`
   flex: 1;
   padding: 14px;
   display: flex;
   flex-direction: column;
`;

export const ContentHeader = styled.div`
   width: 100%;
   height: 25%;
   align-items: center;
   justify-content: center;
    flex-direction: column;
   margin-bottom: 10px;
   position: relative;
   display: flex;
`;

export const ContentBody = styled.div<{ onlyGap?: boolean }>`
   padding: 16px 0;
   align-items: center;
   gap: 6px;
   height: 55%;
   margin-top: 50px;
   display: flex;
   flex-direction: column;
   ${({ onlyGap }) => {
      if (onlyGap) return;

      return css`
         justify-content: space-around;
      `;
   }}
`;

export const ContentFooter = styled.div`
   padding-top: 16px;
   height: 10%;
   justify-content: flex-end;
   display: flex;
`;

export const LogoToGoBack = styled.div`
  width: 100%;
  align-items: center;
  justify-content: center;
  display: flex;
`;

export const LogoContainer = styled.div`
  margin-left: 10px;  
`;