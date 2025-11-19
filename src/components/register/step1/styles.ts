import styled from "styled-components";

// Use div ou img para componentes de imagem
export const LogoLybber = styled.img`
   width: 150px;
   object-fit: contain;
`;

// Use div ou elementos de texto para Text
export const Title = styled.h1`
   text-align: center;
   font-size: 18px;
   margin-top: 20px;
   color: #FFFFFF;
   font-family: "Montserrat_700Bold";
   margin: 0;
   padding: 0;
`;

// Use div para View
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

// Use button ou div com cursor pointer para TouchableOpacity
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

// Ou se preferir usar div em vez de button:
// export const ButtonSignUp = styled.div`
//    display: flex;
//    align-items: center;
//    flex-direction: row;
//    justify-content: center;
//    cursor: pointer;
//    
//    &:hover {
//       opacity: 0.8;
//    }
// `;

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
   margin-bottom: 10px;
   position: relative;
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
  
  &:hover {
     opacity: 0.8;
  }
`;