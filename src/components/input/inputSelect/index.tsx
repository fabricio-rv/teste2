import { useEffect, useMemo, useRef, useState } from "react";
import { Control, useController } from "react-hook-form";
import {
   ChevronIcon,
   Container,
   Dropdown,
   DropdownBackdrop,
   DropdownContainer,
   DropdownItem,
   DropdownMenu,
   ErrorContainer,
   ErrorText,
   IconContainerLeft,
   Label,
   PlaceholderText,
   SearchInput,
   SelectedText
} from "./styles";

interface InputProps {
   label?: string;
   fieldName: string;
   control: Control<any>;
   data: { label: string; value: any }[];
   placeholder?: string;
   error?: string;
   search?: boolean;
   value?: any;
   labelColor?: "INPUT_LABEL_WHITE" | "INPUT_LABEL_BLACK";
   iconName?: string;
   onChange?: ({ value }: { value: string }) => void;
}

export default function InputSelect({
   label,
   fieldName,
   control,
   data,
   placeholder,
   error,
   value,
   labelColor = "INPUT_LABEL_WHITE",
   iconName,
   onChange,
   search = false,
}: InputProps) {
   const [isFocused, setIsFocused] = useState(false);
   const [isOpen, setIsOpen] = useState(false);
   const [searchTerm, setSearchTerm] = useState("");
   const [position, setPosition] = useState({ width: 0, top: 0, left: 0 });

   const containerRef = useRef<HTMLDivElement>(null);
   const dropdownRef = useRef<HTMLDivElement>(null);

   const { field } = useController({
      control,
      defaultValue: value || "",
      name: fieldName,
   });

   const updatePosition = () => {
      if (containerRef.current) {
         const rect = containerRef.current.getBoundingClientRect();
         setPosition({
            width: rect.width,
            top: rect.bottom + window.scrollY,
            left: rect.left + window.scrollX,
         });
      }
   };

   useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
         if (
            dropdownRef.current &&
            !dropdownRef.current.contains(event.target as Node) &&
            containerRef.current &&
            !containerRef.current.contains(event.target as Node)
         ) {
            setIsOpen(false);
            setIsFocused(false);
         }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () => {
         document.removeEventListener("mousedown", handleClickOutside);
      };
   }, []);

   const filteredData = useMemo(() => {
      if (!searchTerm) return data;
      return data.filter(item =>
         item.label.toLowerCase().includes(searchTerm.toLowerCase())
      );
   }, [data, searchTerm]);

   const handleSelect = (item: { label: string; value: any }) => {
      field.onChange(item.value);
      onChange?.({ value: item.value });
      setIsOpen(false);
      setIsFocused(false);
      setSearchTerm("");
   };

   const handleToggleDropdown = () => {
      if (!isOpen) {
         updatePosition();
      }
      setIsOpen(!isOpen);
      setIsFocused(!isOpen);
   };

   const selectedItem = data.find(item => item.value === field.value);

   return (
      <Container>
         {label && <Label color={labelColor}>{label}</Label>}
         <div ref={containerRef}>
            <DropdownContainer
               hasError={!!error}
               isFocused={isFocused || isOpen}
               onClick={handleToggleDropdown}
            >
               {iconName && (
                  <IconContainerLeft>
                     <i
                        className={`ion-${iconName}`}
                        style={{
                           fontSize: "25px",
                           color: isFocused ? "#63c733" :  "#828282"
                        }}
                     />
                  </IconContainerLeft>
               )}

               <Dropdown>
                  {selectedItem ? (
                     <SelectedText>{selectedItem.label}</SelectedText>
                  ) : (
                     <PlaceholderText>{placeholder || "Selecione"}</PlaceholderText>
                  )}

                  <ChevronIcon isOpen={isOpen}>
                     <i className="ion-chevron-down" />
                  </ChevronIcon>
               </Dropdown>
            </DropdownContainer>

            {isOpen && (
               <>
                  <DropdownBackdrop />
                  <DropdownMenu
                     ref={dropdownRef}
                     style={{
                        width: `${position.width}px`,
                        top: `${position.top}px`,
                        left: `${position.left}px`,
                     }}
                  >
                     {search && (
                        <SearchInput
                           placeholder="Pesquisar..."
                           value={searchTerm}
                           onChange={(e) => setSearchTerm(e.target.value)}
                           onClick={(e) => e.stopPropagation()}
                        />
                     )}

                     <div style={{ maxHeight: "300px", overflow: "auto" }}>
                        {filteredData.map((item, index) => (
                           <DropdownItem
                              key={index}
                              onClick={() => handleSelect(item)}
                              isSelected={item.value === field.value}
                           >
                              {item.label}
                           </DropdownItem>
                        ))}

                        {filteredData.length === 0 && (
                           <DropdownItem disabled>
                              Nenhum item encontrado
                           </DropdownItem>
                        )}
                     </div>
                  </DropdownMenu>
               </>
            )}
         </div>

         {error && (
            <ErrorContainer>
               <ErrorText>{error}</ErrorText>
            </ErrorContainer>
         )}
      </Container>
   );
}