import styled from "styled-components";

export const Container = styled.div`
  width: 100%;
  min-height: 100vh;
  background-color: #000000;
  padding: 20px;
`;

export const ContentContainer = styled.div`
  max-width: 600px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
`;

export const PlanInfoContainer = styled.div`
  background: #FFFFFF;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #BDBDBD;
`;

export const PlanTitle = styled.h1`
  font-size: 24px;
  font-weight: 600;
  color: #000000;
  margin-bottom: 16px;
`;

export const PlanDescription = styled.p`
  font-size: 16px;
  color: #666666;
  line-height: 1.5;
  margin-bottom: 8px;
`;

export const SpansContainer = styled.div`
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-bottom: 16px;
`;

export const SpanItem = styled.div`
  display: flex;
  align-items: flex-start;
  gap: 12px;
`;

export const SpanDot = styled.div`
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: #F5F5F5;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
`;

export const SpanText = styled.span`
  font-size: 14px;
  color: #333333;
  line-height: 1.4;
`;

export const PaymentMethodContainer = styled.div`
  background: #FFFFFF;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  border: 1px solid #BDBDBD;
`;

export const PaymentMethodTitle = styled.h2`
  font-size: 18px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16px;
`;

export const PaymentMethodCard = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px;
  background-color: #F8F9FA;
  border-radius: 8px;
  margin-bottom: 16px;
  border: 1px solid #E0E0E0;
`;

export const CardInfoContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
`;

export const CardIcon = styled.div`
  width: 40px;
  height: 40px;
  border-radius: 8px;
  background-color: #FFFFFF;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  border: 1px solid #E0E0E0;
`;

export const CardNumber = styled.div`
  font-size: 16px;
  font-weight: 500;
  color: #333333;
  margin-bottom: 4px;
`;

export const ChangeCardButton = styled.button<{ disabled?: boolean }>`
  background-color: ${(props) => (props.disabled ? "#BDBDBD" : "#1DC18B")};
  color: #FFFFFF;
  border: none;
  border-radius: 6px;
  padding: 10px 16px;
  font-size: 14px;
  font-weight: 500;
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  opacity: ${(props) => (props.disabled ? 0.6 : 1)};
  transition: all 0.2s;
  min-width: 120px;

  &:hover {
    background-color: ${(props) => (props.disabled ? "#BDBDBD" : "#17A073")};
  }
`;

export const ChangeCardText = styled.span`
  color: inherit;
  font-weight: 500;
`;

export const CardFormContainer = styled.div`
  background-color: #F8F9FA;
  border-radius: 8px;
  padding: 20px;
  margin-top: 16px;
  border: 1px solid #E0E0E0;
`;

export const CardFormTitle = styled.h3`
  font-size: 16px;
  font-weight: 600;
  color: #333333;
  margin-bottom: 16px;
`;

export const CardElementContainer = styled.div`
  padding: 12px;
  background-color: #FFFFFF;
  border: 1px solid #BDBDBD;
  border-radius: 8px;
  margin-bottom: 8px;
`;

export const LoadingContainer = styled.div`
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
  flex-direction: column;
  gap: 16px;
`;

export const LoadingText = styled.span`
  font-size: 16px;
  color: #666666;
`;
