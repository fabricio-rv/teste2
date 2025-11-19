import React, { useCallback } from "react";
import { Container, Title, Content, LoadingSpinner } from "./styles";
import { variants } from "./variants";
import {AiOutlineUser} from 'react-icons/ai';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
   title: string;
   onPress: () => void;
   isLoading?: boolean;
   disabled?: boolean;
   style?: React.CSSProperties;
   icon?: React.ReactNode;
   variant?: keyof typeof variants;
   iconName?: string; 
}

const iconMap: { [key: string]: React.ReactNode } = {
   'user': <AiOutlineUser size={20} />,
};

export function ButtonPersonalizado({
   title,
   onPress,
   isLoading = false,
   disabled = false,
   iconName,
   icon,
   variant = "primary",
   style,
   type = "button",
   ...rest
}: ButtonProps) {
   const buttonVariant = variants[variant];
   const isBlocked = isLoading || disabled;

   const buttonStyle = isBlocked
      ? buttonVariant.disabled
      : buttonVariant.enabled;

   const handleAction = useCallback((e: React.MouseEvent) => {
      if (isBlocked) return;

      e.preventDefault();
      onPress();
   }, [isBlocked, onPress]);

   const getLoadingColor = () => {
      if (isBlocked) {
         return buttonVariant.disabled.title.color;
      }
      return buttonVariant.enabled.title.color;
   };

   const renderIcon = () => {
      if (icon) return icon;
      if (iconName && iconMap[iconName]) return iconMap[iconName];
      return null;
   };

   return (
      <Container
         type={type}
         disabled={isBlocked}
         isDisabled={isBlocked}
         isLoading={isLoading}
         onClick={handleAction}
         style={{
            backgroundColor: buttonStyle.button.backgroundColor,
            border: buttonStyle.button.borderWidth ?
               `${buttonStyle.button.borderWidth}px solid ${buttonStyle.button.borderColor}` : 'none',
            ...style
         }}
         {...rest}
      >
         {isLoading ? (
            <Content>
               <LoadingSpinner
                  style={{
                     borderColor: `#f3f3f3`,
                     borderTopColor: getLoadingColor()
                  }}
               />
               <Title style={{ color: buttonStyle.title.color }}>
                  Carregando...
               </Title>
            </Content>
         ) : (
            <Content>
               {renderIcon()}
               <Title style={{ color: buttonStyle.title.color }}>
                  {title}
               </Title>
            </Content>
         )}
      </Container>
   );
}