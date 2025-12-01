// import styled from "styled-components";

// export const Container = styled.ScrollView`
//    flex: 1;
//    padding: 20px;
//    gap: 20px;
// `;

// export const ContentHeader = styled.View`
//    width: 100%;
//    align-items: center;
// `;

// export const LogoLybber = styled.Image`
//    width:  200 px;
//    height:  60 px;
//    margin-left: 10px;
// `;

// export const Title = styled.Text`
//    text-align: center;
//    font-size:  18 px;
//    margin-top: 30px;
//    color:  #FFFFFF;
//    font-family: "Montserrat_700Bold";
// `;

// export const ContentBody = styled.View`
//    margin-top:  30 px;
//    align-items: center;
// `;

// export const ContentCheckBox = styled.View`
//    gap:  12 px;
//    justify-content: start;
//    white-space: pre-wrap;
//    width: 100%;
// `;

// export const ViewButton = styled.View`
//    margin-top: 20px;
//    flex-direction: row;
//    gap: 15px;
// `;

// export const ContentFooter = styled.View`
//    margin-top: 20px;
//    align-items: center;
//    justify-content: center;
// `;

// export const LogoToGoBack = styled.button`
//   display: flex;
//   flex-direction: row;  
//   align-items: center;  
//   justify-content: center; 
//   width: 100%;
//   margin-left: 0px;
//   margin-top: 40px;
//   background: none;
//   border: none;
//   cursor: pointer;
  
//   &:hover {
//      opacity: 0.8;
//   }
// `;

// export const LogoContainer = styled.div`
//   margin-left: 10px;  
// `;

import styled from "styled-components";

export const Container = styled.div`
  flex: 1;
  padding: 20px;
  gap: 20px;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  color: white;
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
  font-size: 18px;
  margin-top: 30px;
  color: #FFFFFF;
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  margin: 0;
`;

export const ContentBody = styled.div`
  margin-top: 30px;
  align-items: center;
  display: flex;
  flex-direction: column;
  width: 100%;
`;

export const ContentCheckBox = styled.div`
  gap: 12px;
  justify-content: flex-start;
  white-space: pre-wrap;
  width: 100%;
  display: flex;
  flex-direction: column;
  //novo
   max-width: 400px;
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
  width: 100%;
`;

export const LogoToGoBack = styled.div`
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

