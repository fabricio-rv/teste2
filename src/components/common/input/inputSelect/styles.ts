import styled, { css } from "styled-components";

interface DropdownContainerProps {
  $hasError: boolean;
  $isFocused: boolean;
}

interface DropdownItemProps {
  $isSelected?: boolean;
  $disabled?: boolean;
}

interface ChevronIconProps {
  $isOpen: boolean;
}

export const Container = styled.div`
  width: 100%;
  margin-bottom: 10px;
  position: relative;
`;

export const Label = styled.span<{
  color: "INPUT_LABEL_WHITE" | "INPUT_LABEL_BLACK";
}>`
  color: ${({ color }) => (color === "INPUT_LABEL_WHITE" ? "#FFFFFF" : "#000000")} !important;
  font-family: var(--font-roboto, "Roboto", sans-serif);
  font-size: 14px;
  margin-bottom: 4px;
  display: block;
`;

export const DropdownContainer = styled.div<DropdownContainerProps>`
  width: 100%;
  height: 48px;
  background-color: #FFFFFF;
  border-radius: 8px;
  border: 1px solid #E0E0E0;
  display: flex;
  align-items: center;
  padding: 0 16px;
  cursor: pointer;
  transition: border-color 0.2s;
  font-family: var(--font-roboto, "Roboto", sans-serif);

  ${({ $isFocused }) =>
    $isFocused &&
    css`
      border-color: #63c733;
    `}
    
  ${({ $hasError }) =>
    $hasError &&
    css`
      border-color: #EB5757;
    `}
`;

export const IconContainerLeft = styled.div`
  margin-right: 8px;
  display: flex;
  align-items: center;
`;

export const Dropdown = styled.div`
  flex: 1;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
`;

export const SelectedText = styled.span`
  font-size: 14px;
  color: #0f172a;
  font-family: var(--font-roboto, "Roboto", sans-serif);
`;

export const PlaceholderText = styled.span`
  font-size: 14px;
  color: #64748b;
  font-family: var(--font-roboto, "Roboto", sans-serif);
`;

export const ChevronIcon = styled.div<ChevronIconProps>`
  display: flex;
  align-items: center;
  transition: transform 0.2s;
  
  ${({ $isOpen }) =>
    $isOpen &&
    css`
      transform: rotate(180deg);
    `}
    
  i {
    font-size: 22px;
    color: #4F4F4F;
  }
`;

export const DropdownMenu = styled.div`
  position: fixed;
  background-color: #FFFFFF;
  border: 1px solid #E0E0E0;
  border-radius: 8px;
  margin-top: 4px;
  z-index: 1000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  overflow: hidden;
  font-family: var(--font-roboto, "Roboto", sans-serif);

  /* scroll custom do padrão global */
  & .styled-scroll {
    max-height: 300px;
    overflow-y: auto;
  }

  & .styled-scroll::-webkit-scrollbar {
    width: 4px;
  }

  & .styled-scroll::-webkit-scrollbar-track {
    background: transparent;
  }

  & .styled-scroll::-webkit-scrollbar-thumb {
    background-color: #cbd5e1;
    border-radius: 6px;
  }

  & .styled-scroll::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
`;

export const DropdownItem = styled.div<DropdownItemProps>`
  padding: 12px 16px;
  font-family: var(--font-roboto, "Roboto", sans-serif);
  color: #0f172a;
  cursor: pointer;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: #F2F2F2;
  }
  
  ${({ $isSelected }) =>
    $isSelected &&
    css`
      background-color: rgba(99, 199, 51, 0.15);
      color: #63c733;
    `}
    
  ${({ $disabled }) =>
    $disabled &&
    css`
      cursor: not-allowed;
      opacity: 0.6;
      
      &:hover {
        background-color: transparent;
      }
    `}
`;

export const SearchInput = styled.input`
  width: 100%;
  height: 40px;
  border: none;
  border-bottom: 1px solid #E0E0E0;
  padding: 0 16px;
  font-family: "Montserrat_400Regular";
  font-size: 14px;
  outline: none;
  
  &:focus {
    border-bottom-color: #63c733;
  }
`;

export const DropdownBackdrop = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
`;

export const ErrorContainer = styled.div`
  width: 99%;
  margin-top: 4px;
`;

export const ErrorText = styled.span`
  font-family: "Montserrat_400Regular";
  font-size: 9px;
  color: #EB5757;
`;
