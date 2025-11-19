import { FiAlertTriangle, FiInfo } from "react-icons/fi";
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

   return (
      <AlertBoxContainer variant={variant}>
         {type === "warning" ? (
            <FiAlertTriangle size={40} style={{ color: "#000000", opacity: 0.4 }} />
         ) : (
            <FiInfo size={40} style={{ color: "#000000", opacity: 0.4 }} />
         )}
         <AlertBoxMessage>{message}</AlertBoxMessage>
      </AlertBoxContainer>
   );
}
