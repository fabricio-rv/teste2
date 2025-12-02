import styled from "styled-components";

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
  
  &:hover {
    opacity: 0.8;
  }
`;

export const TermsContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center ;
  margin-top: 20px;
  padding: 0 5px;
  cursor: pointer;
   width: 100%;
  &:hover {
    opacity: 0.8;
  }
`;

export const CheckboxContainer = styled.div`
  margin-right: 10px;
  cursor: pointer;
  
  &:hover {
    opacity: 0.8;
  }
`;

export const TermsText = styled.span`
  color: #0f172a;
  font-size: 14px;
  flex: 1;
  flex-wrap: wrap;
  line-height: 1.4;
  font-family: var(--font-roboto, "Roboto", sans-serif);
`;

export const TermsLink = styled.span`
  color: #63c733;
  text-decoration: underline;
  font-weight: bold;
  cursor: pointer;
  
  &:hover {
    opacity: 0.8;
  }
`;

export const TermosWrapper = styled.div`
   margin-top: 20px;
   margin-bottom: 20px;
   flex: 1;
   display: flex;
   flex-direction: column;
`;

export const TermosContent = styled.div`
   padding: 15px;
   background-color: #E5E5E5;
   border-radius: 8px;
   border: 1px solid #DEDCD3;
   max-height: 400px;
   overflow-y: auto;
`;

export const TermosTitle = styled.h2`
  font-size: 16px;
  font-weight: bold;
  color: #000000;
  text-align: center;
  margin: 0;
  flex: 1;
`;

export const TermosSubtitle = styled.h3`
   font-size: 14px;
   font-weight: 600;
   color: #000000;
   margin-bottom: 5px;
   text-align: center;
   margin: 0 0 5px 0;
`;

export const TermosInfo = styled.p`
   font-size: 12px;
   color: #000000;
   margin-bottom: 15px;
   text-align: center;
   margin: 0 0 15px 0;
`;

export const TermoItem = styled.div`
   margin-bottom: 15px;
`;

export const TermoItemTitle = styled.h4`
   font-size: 14px;
   font-weight: 600;
   color: #000000;
   margin-bottom: 8px;
   margin: 0 0 8px 0;
`;

export const TermoSubItem = styled.div`
   margin-left: 10px;
   margin-bottom: 10px;
   padding-left: 10px;
   border-left: 2px solid #1DC18B;
`;

export const TermoSubItemTitle = styled.h5`
   font-size: 12px;
   font-weight: 600;
   color: #000000;
   margin-bottom: 5px;
   margin: 0 0 5px 0;
`;

export const TermoItemText = styled.p`
   font-size: 11px;
   color: #000000;
   line-height: 16px;
   margin-bottom: 4px;
   margin: 0 0 4px 0;
`;

export const TermoBold = styled.strong`
   font-weight: bold;
   color: #000000;
`;

export const TermosCloseButton = styled.button`
   margin-top: 15px;
   padding: 12px;
   background-color: #1DC18B;
   border-radius: 6px;
   align-items: center;
   border: none;
   cursor: pointer;
   color: #FFFFFF;
   font-size: 14px;
   font-weight: 600;
   font-family: inherit;
   
   &:hover {
      opacity: 0.9;
   }
`;

export const TermosCloseButtonText = styled.span`
   color: #FFFFFF;
   font-size: 14px;
   font-weight: 600;
`;

export const TermosFullScreen = styled.div`
   flex: 1;
   background-color: #E5E5E5;
   border-radius: 10px;
   display: flex;
   flex-direction: column;
   position: fixed;
   top: 0;
   left: 0;
   right: 0;
   bottom: 0;
   z-index: 1000;
`;

export const TermosHeader = styled.div`
    display: flex;
   align-items: center;
   justify-content: center;
   padding: 16px;
   background-color: #FFFFFF;
   border-bottom: 1px solid #DEDCD3;
   border-radius: 10px 10px 0 0;
   height: 60px;
   position: relative;
   width: 100%;
`;

export const TermosContentFull = styled.div`
   flex: 1;
   padding: 20px;
   background-color: #E5E5E5;
   border-radius: 10px;
   overflow-y: auto;
   font-family: var(--font-roboto, system-ui), sans-serif;
`;

export const TermosTitleMain = styled.h1`
   font-size: 18px;
   font-weight: bold;
   color: #000000;
   margin-bottom: 10px;
   text-align: center;
   margin: 0 0 10px 0;
`;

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

export const HeaderTopTermo = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  position: relative;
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

export const LogoToGoBackTermo = styled.button`
  background: none;
  border: none;
  cursor: pointer;
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 40px;
  height: 40px;
  position: absolute;
  left: 40%;
  top: 40%;
  transform: translateY(-50%);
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

export const BackArrowTermo = styled.span`
  font-size: 50px;
  color: #000000ff;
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
