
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
`;

export const ContentBody = styled.div`
  flex: 1;
  align-items: flex-start;
  gap: 12px;
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const ContentFooter = styled.div`
  align-items: center;
  justify-content: center;
  display: flex;
  flex-direction: column;
  width: 100%;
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
  color: "#FFFFFF";
  font-family: "Montserrat_700Bold";
  margin: 0;
`;

export const Subtitle = styled.p`
  text-align: center;
  font-size: 12px;
  margin-top: 12px;
  color: "#FFFFFF";
  font-family: "Montserrat_700Bold";
  margin: 0;
`;

export const TouchableUpload = styled.button`
  background-color: #63c733;
  display: flex;
  flex-direction: row;
  padding: 12px;
  gap: 10px;
  border-radius: 10px;
  justify-content: center;
  align-items: center;
  margin-bottom: 10px;
  width: 100%;
  border: none;
  cursor: pointer;
  color: #FFF;
  font-size: 16px;
  
  &:hover {
    opacity: 0.9;
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export const UploadedFile = styled.div`
  border-radius: 10px;
  border: 1px solid "#BDBDBD";
  min-height: 64px;
  padding: 12px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  box-sizing: border-box;
`;

export const UploadedFileStartContent = styled.div`
  flex: 1;
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
`;

export const TouchableUploadedFileRemove = styled.button`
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

export const UploadedFileName = styled.span`
  flex-shrink: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: "#BDBDBD";
  font-size: 14px;
`;

export const StyledText = styled.p`
  font-size: 14px;
  color: #FFF;
  margin-top: 10px;
  font-family: "Montserrat_500Medium";
  line-height: 1.4;
  width: 100%;
`;