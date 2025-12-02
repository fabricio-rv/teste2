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
  color: #000000;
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
  overflow-x: auto;
  overflow-y: visible;
  box-sizing: border-box;
  scroll-padding-left: 20px;
  scroll-padding-right: 20px;

  /* Estilização do scroll customizado */
  &::-webkit-scrollbar {
    width: 6px;
    height: 6px;
  }

  &::-webkit-scrollbar-track {
    background: transparent;
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 6px;
    transition: background-color 0.2s ease;
  }

  &::-webkit-scrollbar-thumb:hover {
    background-color: #94a3b8;
  }

  /* Para Firefox */
  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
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
  gap: 16px;
  width: fit-content;
  min-width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 20px 12px;
  align-items: stretch;
  justify-content: center;
  box-sizing: border-box;

  @media (max-width: 1100px) {
    gap: 14px;
    max-width: 1000px;
    padding: 0 16px 12px;
  }

  @media (max-width: 720px) {
    flex-direction: column;
    flex-wrap: nowrap;
    align-items: center;
    padding: 0 10px 10px;
    width: 100%;
    min-width: 100%;
    justify-content: center;
  }
`;

export const PlanCard = styled.div<{ selected?: boolean }>`
  border: 1px solid ${({ selected }) => (selected ? "#22c55e" : "#e5e7eb")};
  border-radius: 18px;
  padding: 20px 16px;
  background-color: ${({ selected }) => (selected ? "#f8fff7" : "#ffffff")};
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  width: 280px;
  flex-shrink: 0;
  min-height: 460px;
  transition: all 0.25s ease;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.06);
  position: relative;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 16px 40px rgba(0, 0, 0, 0.1);
    border-color: ${({ selected }) => (selected ? "#16a34a" : "#cbd5e1")};
  }

  @media (max-width: 1200px) {
    padding: 20px 16px;
  }

  @media (max-width: 1024px) {
    padding: 20px 16px;
  }

  @media (max-width: 768px) {
    max-width: 100%;
    padding: 18px 14px;
    margin: 0 auto;
  }
`;

export const PlanHeader = styled.div`
  margin-bottom: 20px;
  text-align: center;
`;

export const PlanTitle = styled.span`
  font-size: 20px;
  font-weight: 700;
  color: #0f172a;
  font-family: "Montserrat", sans-serif;
  margin-bottom: 6px;
  display: block;
`;

export const PlanSubtitle = styled.span`
  font-size: 14px;
  color: #475569;
  font-family: "Montserrat", sans-serif;
  display: block;
  line-height: 1.5;
`;

export const PlanPrice = styled.div`
  margin-bottom: 22px;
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
  gap: 6px;
  margin-top: 4px;
`;

export const PlanPriceValue = styled.span`
  font-size: 32px;
  font-weight: 700;
  color: #0f172a;
  font-family: "Montserrat", sans-serif;
`;

export const PlanPriceMonth = styled.span`
  font-size: 14px;
  color: #6b7280;
  margin-bottom: 6px;
  font-family: "Montserrat", sans-serif;
`;

export const PlanFeatures = styled.div`
  margin: 6px 0 14px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
`;

export const FeatureItem = styled.div`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  gap: 10px;
`;

export const FeatureText = styled.span`
  font-size: 14px;
  flex: 1;
  color: #1f2937;
  font-family: "Montserrat", sans-serif;
  line-height: 1.45;
`;

export const SelectButton = styled.button<{ selected?: boolean }>`
  background-color: ${({ selected }) => (selected ? "#22c55e" : "transparent")};
  color: ${({ selected }) => (selected ? "#ffffff" : "#22c55e")};
  border: 1.5px solid #22c55e;
  padding: 14px 18px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  margin-top: auto;
  cursor: pointer;
  width: 100%;
  transition: all 0.3s ease;
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
  
  &:hover {
    background-color: ${({ selected }) => (selected ? "#16a34a" : "rgba(34, 197, 94, 0.08)")};
    transform: translateY(-1px);
  }
  
  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
  }
`;

export const ButtonText = styled.span`
  color: inherit;
  font-size: 15px;
  font-family: "Montserrat", sans-serif;
  font-weight: 700;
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

export const LogoToGoBack = styled.div``;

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
