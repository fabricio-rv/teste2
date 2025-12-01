

import styled from "styled-components";

export const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  width: 100%;
  padding: 20px;
  gap: 20px;
  overflow-y: auto;
`;

export const ContentHeader = styled.div`
  width: 100%;
  align-items: center;
  display: flex;
  flex-direction: column;
  position: relative;
  margin-bottom: 20px;
`;

export const IconToGoBack = styled.button`
  position: absolute;
  left: 0;
  top: 0;
  z-index: 1;
  margin-bottom: 20px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  
  &:hover {
    opacity: 0.8;
  }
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

export const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
`;

export const LogoLybber = styled.img`
  width: 200px;
  height: 60px;
  margin: 0 auto;
  margin-top: 10px;
`;

export const Title = styled.h1`
  text-align: center;
  font-size: 18px;
  margin-top: 20px;
  color: #FFFFFF;
  font-family: "Montserrat_700Bold";
  margin: 0;
`;

export const Subtitle = styled.p`
  text-align: center;
  font-size: 12px;
  margin-top: 12px;
  color: #FFFFFF;
  font-family: "Montserrat_700Bold";
  margin: 0;
`;

export const Description = styled.p`
  margin-top: 4px;
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 500;
  text-align: center;
  margin: 0;
  line-height: 1.4;
`;

export const Content = styled.div`
  margin-top: 18px;
  flex: 1;
  gap: 12px;
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const ContainerCnaeList = styled.div`
  margin-bottom: 0px;
  width: 100%;
`;

export const CnaeList = styled.div`
  flex: 1;
  border-radius: 12px;
  padding: 0 6px;
  display: flex;
  flex-direction: column;
  gap: 8px;
`;

export const CnaeListTitle = styled.span`
  margin-left: 6px;
  margin-bottom: 4px;
  font-size: 14px;
  font-family: "Montserrat_500Medium";
  color: #FFFFFF;
`;

export const CnaeListItem = styled.div`
  display: flex;
  flex-direction: row;
  min-height: 52px;
  gap: 14px;
  padding: 10px;
  align-items: center;
  justify-content: space-between;
  border-bottom: 0.5px solid "#666360";
  background-color: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
`;

export const CnaeListItemTitle = styled.span`
  flex: 1;
  font-family: "Montserrat_400Regular";
  font-size: 12px;
  color: #FFFFFF;
  line-height: 1.4;
`;

export const CnaeListItemDeleteIcon = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  &:hover {
    opacity: 0.8;
  }
`;

export const ContentFooter = styled.div`
  display: flex;
  flex-direction: column;
  gap: 16px;
  width: 100%;
  margin-top: auto;
`;