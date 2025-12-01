import React from "react";
import { Container, Box, Label } from "./styles";
import { FiCheck } from "react-icons/fi"; 

interface CheckboxProps {
   checked: boolean;
   onChange: (newValue: boolean) => void;
   children: React.ReactNode;
   variant?: "white" | "primary" | "secondary";
}

export default function Checkbox({
   checked,
   onChange,
   children,
}: CheckboxProps) {
   return (
      <Container onClick={() => onChange(!checked)}>
         <Box checked={checked}>
            {checked && <FiCheck size={14} color="#ffffff" />}
         </Box>
         <Label>{children}</Label>
      </Container>
   );
}