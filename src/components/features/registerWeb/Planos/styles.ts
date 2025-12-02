import styled from "styled-components";

export const Container = styled.div`
  flex: 1;
  padding: 16px;
  width: 100%;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

export const Title = styled.h1`
  text-align: center;
  font-size: 18px;
  color: #000000 !important;
  font-family: "Montserrat", sans-serif;
  font-weight: 600;
  margin: 0;
  padding: 0 20px;
`;

export const ContentBody = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  gap: 32px;
  flex: 1;
  width: 100%;
  max-width: 100%;
  padding: 20px 0;
  overflow-x: visible;
  overflow-y: visible;
  box-sizing: border-box;
`;

export const ContentFooter = styled.div`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: 20px;
  margin-bottom: 20px;
`;

export const Title1 = styled.span`
  text-align: center;
  font-size: 24px;
  margin-bottom: 40px;
  color: #FFFFFF;
  font-family: "Montserrat_700Bold";
  width: 100%;
`;

export const IconToGoBack = styled.button`
  position: absolute;
  left: 0;
  top: 10px;
  z-index: 1;
  background: none;
  border: none;
  cursor: pointer;
  padding: 8px;
  
  &:hover {
    opacity: 0.8;
  }
`;

export const PlansContainer = styled.div`
  display: flex;
  flex-direction: row;
  flex-wrap: nowrap;
  gap: 30px;
  width: fit-content;
  min-width: 930px;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0;
  align-items: stretch;
  justify-content: center;
  box-sizing: border-box;

  @media (max-width: 1200px) {
    min-width: 790px;
    max-width: 1000px;
    gap: 25px;
  }

  @media (max-width: 1024px) {
    flex-wrap: wrap;
    justify-content: center;
    gap: 20px;
    max-width: 800px;
    min-width: auto;
    width: 100%;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: center;
    gap: 20px;
    padding: 0 16px;
    max-width: 500px;
    min-width: auto;
    width: 100%;
  }
`;

export const PlanCard = styled.div<{ selected?: boolean }>`
  border: 2px solid ${({ selected }) => (selected ? "#63c733" : "#4F4F4F")};
  border-radius: 16px;
  padding: 5px 30px;
  background-color: #FFFFFF;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 450px;
  min-height: 650px;
  flex-shrink: 0;
  transition: all 0.3s ease;
  box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
  position: relative;

  &:hover {
    transform: translateY(-6px);
    box-shadow: 0 12px 35px rgba(0, 0, 0, 0.2);
    border-color: ${({ selected }) => (selected ? "#63c733" : "#666666")};
  }

  @media (max-width: 1200px) {
    width: 380px;
    min-height: 620px;
    padding: 30px 25px;
  }

  @media (max-width: 1024px) {
    width: 350px;
    min-height: 600px;
    padding: 28px 22px;
  }

  @media (max-width: 768px) {
    width: 100%;
    max-width: 100%;
    min-height: auto;
    padding: 25px 20px;
    margin: 0 auto;
  }
`;

export const PlanHeader = styled.div`
  margin-bottom: 28px;
  text-align: center;
`;

export const PlanTitle = styled.span`
  font-size: 26px;
  font-weight: bold;
  color: #111827;
  font-family: "Montserrat_700Bold";
  margin-bottom: 12px;
  display: block;
`;

export const PlanSubtitle = styled.span`
  font-size: 16px;
  color: #4b5563;
  font-family: "Montserrat_400Regular";
  display: block;
  line-height: 1.5;
`;

export const PlanPrice = styled.div`
  margin-bottom: 32px;
  text-align: center;
`;

export const PlanFromPrice = styled.span`
  font-size: 15px;
  color: #6b7280;
  text-decoration: line-through;
  font-family: "Montserrat_400Regular";
  display: block;
`;

export const PriceContainer = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  justify-content: center;
  gap: 8px;
  margin-top: 5px;
`;

export const PlanPriceValue = styled.span`
  font-size: 42px;
  font-weight: bold;
  color: #111827;
  font-family: "Montserrat_700Bold";
`;

export const PlanPriceMonth = styled.span`
  font-size: 18px;
  color: #6b7280;
  margin-bottom: 8px;
  font-family: "Montserrat_400Regular";
`;

export const PlanFeatures = styled.div`
  margin: 10px 0;
  display: flex;
  flex-direction: column;
  gap: 18px;
  flex: 1;
`;

export const FeatureItem = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 12px;
`;

export const FeatureText = styled.span`
  font-size: 16px;
  flex: 1;
  color: #374151;
  font-family: "Montserrat_400Regular";
  line-height: 1.5;
`;

export const SelectButton = styled.button<{ selected?: boolean }>`
  background-color: ${({ selected }) => (selected ? "#63c733" : "#4F4F4F")};
  padding: 20px 24px;
  border: none;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: auto;
  cursor: pointer;
  width: 100%;
  transition: all 0.3s ease;
  font-family: "Montserrat_700Bold";
  
  &:hover {
    background-color: ${({ selected }) => (selected ? "#5ab32f" : "#424242")};
    transform: translateY(-2px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const ButtonText = styled.span`
  color: white;
  font-size: 18px;
  font-family: "Montserrat_700Bold";
  font-weight: bold;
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
