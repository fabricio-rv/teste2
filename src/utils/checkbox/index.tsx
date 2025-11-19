import React from "react";
import { Container, Box, Label } from "./styles";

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
            {checked && (
               <svg
                  width="14"
                  height="14"
                  viewBox="0 0 14 14"
                  fill="none"
               >
                  <path
                     d="M11.6666 3.5L5.24992 9.91667L2.33325 7"
                     stroke="#FFFFFF"
                     strokeWidth="2"
                     strokeLinecap="round"
                     strokeLinejoin="round"
                  />
               </svg>
            )}
         </Box>
         <Label>{children}</Label>
      </Container>
   );
}