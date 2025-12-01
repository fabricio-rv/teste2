import styled from "styled-components";

export const Container = styled.div`
  flex: 1;
  background-color: #63c733;
  min-height: 100vh;
  display: flex;
  flex-direction: column;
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

export const Title = styled.h1`
  text-align: center;
  font-size: 18px;
  color: #ffffff;
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
  margin: 0;
  padding: 0 20px;
`;

export const ContentBody = styled.div`
  flex: 1;
  padding: 24px;
  border-top-left-radius: 24px;
  border-top-right-radius: 24px;
  display: flex;
  flex-direction: column;
`;

export const InputGroup = styled.div`
  width: 100%;
`;

export const Label = styled.label`
  display: block;
  font-size: 14px;
  color: #ffffffff;
  margin-bottom: 8px;
  font-family: "Montserrat", sans-serif;
  font-weight: 500;
`;

export const Input = styled.input`
  width: 100%;
  height: 48px;
  padding: 0 16px;
  border: 1px solid #e0e0e0;
  border-radius: 8px;
  font-size: 14px;
  font-family: "Montserrat", sans-serif;
  background-color: #ffffff;
  color: #333333;
  
  &:focus {
    border-color: #63c733;
    outline: none;
  }
  
  &::placeholder {
    color: #999999;
  }
`;

export const ContentFooter = styled.div`
  padding: 20px 24px;
  display: flex;
  flex-direction: column;
  gap: 12px;
`;

export const Spacer = styled.div`
  width: 40px;
  visibility: hidden;
`;
