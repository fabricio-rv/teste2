import React, { useState, useMemo, useRef } from "react";
import {
   Body,
   Container,
   ErrorContainer,
   ErrorText,
   IconContainerLeft,
   IconContainerRight,
   InputText,
   TextArea,
   Label,
   StartContent,
} from "./styles";
import { Control, useController } from "react-hook-form";
import { maskPhoneNumber } from "../../../utils/format/phone";
import { maskCurrency } from "../../../utils/format/currency";
import { maskZipCode } from "../../../utils/format/zipCode";
import { maskCpf } from "../../../utils/format/cpf";
import { maskCnpj } from "../../../utils/format/cnpj";
import { maskDate } from "../../../utils/format/date";
import { maskPis } from "../../../utils/format/pis";
import { maskCreditCard } from "../../../utils/format/maskCreditCard";

import { FiEye, FiEyeOff } from 'react-icons/fi';

interface BaseInputProps {
   mask?: keyof typeof masks;
   label?: string;
   fieldName: string;
   control: Control<any>;
   placeholder?: string;
   error?: string;
   defaultValue?: string;
   rightIcon?: React.ReactNode;
   secureTextEntry?: boolean;
   labelColor?: "INPUT_LABEL_WHITE" | "INPUT_LABEL_BLACK";
   iconColor?: string;
   iconName?: React.ReactNode;
   iconSize?: number;
   containerStyle?: React.CSSProperties;
   isLoading?: boolean;
   startContent?: React.ReactNode;
   multiline?: boolean;
   rows?: number;
   nativeAutoCorrect?: boolean;
   nativeAutoCapitalize?: "none" | "sentences" | "words" | "characters";
   nativeKeyboardType?: string;
}

type InputProps = BaseInputProps & Omit<React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>,
   'autoCorrect' | 'autoCapitalize' | 'keyboardType' | 'secureTextEntry'>;

const masks = {
   phone: (text: string) => maskPhoneNumber(text),
   currency: (text: string) => maskCurrency(text),
   zipCode: (text: string) => maskZipCode(text),
   cpf: (text: string) => maskCpf(text),
   cnpj: (text: string) => maskCnpj(text),
   date: (text: string) => maskDate(text),
   pis: (text: string) => maskPis(text),
   creditCard: (text: string) => maskCreditCard(text),
};

const Input: React.FC<InputProps> = ({
   label,
   fieldName,
   isLoading = false,
   mask,
   labelColor = "INPUT_LABEL_WHITE",
   iconName,
   iconSize = 20,
   control,
   rightIcon,
   secureTextEntry = false,
   containerStyle,
   placeholder,
   onChange,
   error,
   iconColor,
   defaultValue = "",
   startContent,
   type = "text",
   multiline = false,
   rows = 4,
   nativeAutoCorrect,
   nativeAutoCapitalize,
   nativeKeyboardType,
   ...rest
}) => {
   const inputRef = useRef<HTMLInputElement>(null);
   const textAreaRef = useRef<HTMLTextAreaElement>(null);

   const [isFilled, setIsFilled] = useState(!!defaultValue);
   const [isFocused, setIsFocused] = useState(false);
   const [secure, setSecure] = useState(secureTextEntry);

   const { field } = useController({
      control,
      defaultValue,
      name: fieldName,
   });

   const handleFocus = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setIsFocused(true);
      rest.onFocus?.(e as any);
   };

   const handleBlur = (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      setIsFocused(false);
      setIsFilled(!!field.value);
      rest.onBlur?.(e as any);
   };

   const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      let value = e.target.value;

      console.log('Valor antes da máscara:', value);

      if (mask && masks[mask]) {
         value = masks[mask](value);
         console.log('Valor após máscara:', value);
      }

      field.onChange(value);
      onChange?.(e);
   };

   const handleToggleSecure = () => {
      setSecure(!secure);
   };

   // No componente Input, modifique a função getWebProps:
   const getWebProps = () => {
      const webProps: any = { ...rest };

      // SE HOUVER MÁSCARA, FORÇA type="text" independente do keyboardType
      if (mask) {
         webProps.type = "text";
      } else {
         if (nativeKeyboardType) {
            const typeMap: { [key: string]: string } = {
               "email-address": "email",
               "number-pad": "number",
               "phone-pad": "tel",
               "decimal-pad": "number",
               "default": "text",
            };
            webProps.type = typeMap[nativeKeyboardType] || type;
         } else if (secureTextEntry) {
            webProps.type = secure ? "password" : "text";
         } else {
            webProps.type = type;
         }
      }

      if (nativeAutoCorrect !== undefined) {
         webProps.autoCorrect = nativeAutoCorrect ? "on" : "off";
      }

      if (nativeAutoCapitalize) {
         webProps.autoCapitalize = nativeAutoCapitalize;
      }

      return webProps;
   };

   const colorSecondary = useMemo(() => {
      if (error) return "#EB5757";
      if (isFocused || isFilled) return "#63c733";
      return "#000000";
   }, [isFocused, error, isFilled]);

   const renderIcon = () => {
      if (!iconName) return null;

      if (React.isValidElement(iconName)) {
         return React.cloneElement(iconName as React.ReactElement<any>, {
            size: iconSize,
            color: colorSecondary,
         });
      }

      return iconName;
   };

   const webProps = getWebProps();

   return (
      <Container>
         {label && (
            <Label $color={labelColor}>{label}</Label>
         )}

         <Body
            $hasError={!!error}
            $isFocused={isFocused}
            $isFilled={isFilled}
            style={containerStyle}
         >
            {startContent && <StartContent>{startContent}</StartContent>}

            {iconName && (
               <IconContainerLeft
                  $hasError={!!error}
                  $isFocused={isFocused}
                  $isFilled={isFilled}
               >
                  {renderIcon()}
               </IconContainerLeft>
            )}

            {multiline ? (
               <TextArea
                  ref={textAreaRef}
                  value={field.value || ''}
                  placeholder={placeholder}
                  onChange={handleChange}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  $hasError={!!error}
                  $isFocused={isFocused}
                  $isFilled={isFilled}
                  rows={rows}
                  {...webProps}
               />
            ) : (
               <InputText
                  ref={inputRef}
                  value={field.value || ''}
                  placeholder={placeholder}
                  onChange={handleChange}
                  onFocus={handleFocus}
                  onBlur={handleBlur}
                  $hasError={!!error}
                  $isFocused={isFocused}
                  $isFilled={isFilled}
                  {...webProps}
               />
            )}

            {rightIcon && (
               <IconContainerRight>
                  {rightIcon}
               </IconContainerRight>
            )}

            {!isLoading && secureTextEntry && (
               <IconContainerRight>
                  <button
                     onClick={handleToggleSecure}
                     type="button"
                     style={{
                        background: 'none',
                        border: 'none',
                        cursor: 'pointer',
                        padding: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        borderRadius: '4px',
                        transition: 'background-color 0.2s',
                     }}
                     onMouseOver={(e) => {
                        e.currentTarget.style.backgroundColor = "#E0E0E0";
                     }}
                     onMouseOut={(e) => {
                        e.currentTarget.style.backgroundColor = 'transparent';
                     }}
                  >
                     {secure ? (
                        <FiEyeOff size={iconSize} color={iconColor || "#000000"} />
                     ) : (
                           <FiEye size={iconSize} color={iconColor || "#000000"} />
                     )}
                  </button>
               </IconContainerRight>
            )}

            {isLoading && (
               <IconContainerRight>
                  <div
                     style={{
                        width: '20px',
                        height: '20px',
                        border: `2px solid #63c733`,
                        borderTop: `2px solid transparent`,
                        borderRadius: '50%',
                        animation: 'spin 1s linear infinite'
                     }}
                  />
               </IconContainerRight>
            )}
         </Body>

         <ErrorContainer>
            {error && <ErrorText>{error}</ErrorText>}
         </ErrorContainer>

         <style>
            {`
               @keyframes spin {
                  0% { transform: rotate(0deg); }
                  100% { transform: rotate(360deg); }
               }
            `}
         </style>
      </Container>
   );
};

export default Input;