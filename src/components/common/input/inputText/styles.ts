// components/form/inputs/inputText/styles.ts
import styled, { css } from "styled-components";

interface BodyProps {
  $hasError: boolean;
  $isFocused: boolean;
  $isFilled?: boolean;
}

interface TextContainerProps {
  $hasError: boolean;
  $isFocused: boolean;
  $isFilled?: boolean;
}

// Defina as cores como constantes para reutilização
const COLORS = {
  WHITE: "#FFFFFF",
  BLACK: "#000000",
  GRAY: "#828282",
  LIGHT_GRAY: "#E0E0E0",
  GREEN: "#63c733",
  RED: "#EB5757",
  TRANSPARENT: "transparent",
};

export const Label = styled.label<{
  $color: "INPUT_LABEL_WHITE" | "INPUT_LABEL_BLACK";
}>`
  display: block;
  color: ${({ $color }) => ($color === "INPUT_LABEL_WHITE" ? COLORS.WHITE : COLORS.BLACK)};
  font-family: "Montserrat_500Medium";
  font-size: 14px;
  margin-bottom: 8px;
  font-weight: 500;
`;

export const Container = styled.div`
  margin-bottom: 16px;
  width: 100%;
`;

export const Body = styled.div<BodyProps>`
  width: 100%;
  display: flex;
  align-items: center;
  min-height: 48px;
  border-radius: 8px;
  background-color: ${COLORS.WHITE}; /* CORRIGIDO: fundo branco */
  border: 1px solid ${COLORS.LIGHT_GRAY}; /* CORRIGIDO: borda cinza */
  transition: all 0.2s ease-in-out;
  position: relative;

  ${({ $isFocused, $isFilled }) =>
    ($isFocused || $isFilled) &&
    css`
      border-color: ${COLORS.GREEN};
      box-shadow: 0 0 0 2px ${COLORS.GREEN}33; /* Adiciona transparência */
    `}

  ${({ $hasError }) =>
    $hasError &&
    css`
      border-color: ${COLORS.RED};
      box-shadow: 0 0 0 2px ${COLORS.RED}33; /* Adiciona transparência */
    `}
`;

export const StartContent = styled.div`
  padding-left: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${COLORS.TRANSPARENT};
`;

export const IconContainerLeft = styled.div<BodyProps>`
  padding-left: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${COLORS.TRANSPARENT};
`;

export const IconContainerRight = styled.div`
  padding-right: 12px;
  display: flex;
  justify-content: center;
  align-items: center;
  background-color: ${COLORS.TRANSPARENT};
`;

export const InputText = styled.input<TextContainerProps>`
  flex: 1;
  width: 100%;
  height: 100%;
  border: none;
  outline: none;
  font-size: 14px;
  border-radius: 8px;
  color: ${COLORS.BLACK}; /* CORRIGIDO: texto preto */
  font-family: "Montserrat_400Regular";
  padding: 12px;
  background: ${COLORS.TRANSPARENT};

  &::placeholder {
    color: ${COLORS.GRAY}; /* CORRIGIDO: placeholder cinza */
  }

  &[type="number"] {
    -moz-appearance: textfield;
  }

  &[type="number"]::-webkit-outer-spin-button,
  &[type="number"]::-webkit-inner-spin-button {
    -webkit-appearance: none;
    margin: 0;
  }
`;

export const TextArea = styled.textarea<TextContainerProps>`
  flex: 1;
  width: 100%;
  border: none;
  outline: none;
  font-size: 14px;
  border-radius: 8px;
  color: ${COLORS.BLACK}; /* CORRIGIDO: texto preto */
  font-family: "Montserrat_400Regular";
  padding: 12px;
  background: ${COLORS.TRANSPARENT};
  resize: vertical;
  min-height: 80px;
  font-family: inherit;

  &::placeholder {
    color: ${COLORS.GRAY}; /* CORRIGIDO: placeholder cinza */
  }
`;

export const ErrorContainer = styled.div`
  width: 100%;
  margin-top: 4px;
`;

export const ErrorText = styled.span`
  font-family: "Montserrat_500Medium";
  font-size: 12px;
  color: ${COLORS.RED}; /* CORRIGIDO: erro vermelho */
  font-weight: 500;
`;
