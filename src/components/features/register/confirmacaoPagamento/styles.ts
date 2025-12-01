import styled from "styled-components";

export const Container = styled.div`
  flex: 1;
  padding: 20px;
  background-color: #63c733;
  overflow-y: auto;
  height: 100vh;
  box-sizing: border-box;
`;

export const ContentHeader = styled.div`
  width: 100%;
  align-items: center;
  display: flex;
  flex-direction: column;
`;

export const LogoLybber = styled.img`
  width: 200px;
  height: 60px;
  margin-left: 10px;
`;

export const Title = styled.h1`
  text-align: center;
  font-size: 26px;
  margin-top: 20px;
  color: #FFFFFF;
  font-family: "Montserrat_700Bold", sans-serif;
  margin: 20px 0 0 0;
`;

export const ContentBody = styled.div`
  margin-top: 10px;
  align-items: center;
  display: flex;
  flex-direction: column;
`;

export const ViewButton = styled.div`
  margin-top: 20px;
  flex-direction: row;
  gap: 15px;
  display: flex;
`;

export const ContentFooter = styled.div`
  margin-top: 20px;
  align-items: center;
  justify-content: center;
  display: flex;
  flex-direction: column;
`;

export const ButtonSignUp = styled.button`
  align-items: center;
  flex-direction: row;
  justify-content: center;
  display: flex;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
`;

export const TitleButtonSignUp1 = styled.span`
  font-size: 12px;
  color: #828282;
  font-family: "Montserrat_400Regular", sans-serif;
`;

export const TitleButtonSingUp2 = styled.span`
  font-size: 14px;
  margin-left: 10px;
  color: #828282;
  text-decoration-line: underline;
  font-family: "Montserrat_700Bold", sans-serif;
`;

export const SuccessMessage = styled.p`
  font-size: 16px;
  color: #FFFFFF;
  text-align: center;
  margin-top: 20px;
  padding: 0 20px;
`;

export const SuccessIconContainer = styled.div`
  align-items: center;
  justify-content: center;
  margin-bottom: 20px;
  display: flex;
`;
