import { FaExclamationTriangle, FaInfoCircle } from "react-icons/fa";
import { AlertBoxContainer, AlertBoxMessage } from "./styles";

interface InfoMessageProps {
   type: keyof typeof variants;
   message: string;
}

const variants = {
   warning: {
      backgroundColor: "#F7FBC7",
      borderColor: "#CCC968",
   },
   info: {
      backgroundColor: "#E0F7FF",
      borderColor: "#76B5E1",
   },
};

export type IAlertBoxVariant = (typeof variants)[keyof typeof variants];

export default function AlertBox({ type, message }: InfoMessageProps) {
   const variant = variants[type];

   const IconComponent = type === "warning" ? FaExclamationTriangle : FaInfoCircle;

   return (
      <AlertBoxContainer variant={variant}>
         <IconComponent
            size={20} 
            style={{ color: "#000000", opacity: 0.4 }}
         />
         <AlertBoxMessage>{message}</AlertBoxMessage>
      </AlertBoxContainer>
   );
}