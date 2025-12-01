
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate } from "react-router-dom";
import AlertBox from "@/components/alertBox";
import Input from "@/components/input/inputText";
import lybber from "@/assets/LogoLarge.png";
import * as S from "./styles";
import { IoChevronBack, IoDocument, IoClose } from "react-icons/io5";
import { FaFileUpload } from "react-icons/fa";
import { IOpenBusinessSteps } from "../../..";
import { ButtonPersonalizado } from "@/components/button/ButtonPersonalizado/ButtonPersonalizado";
import { DocumentationDTO, useBusinessFormStore } from "@/store/formOpenBusiness";

interface StepTwoProps {
   nextStep: (step: IOpenBusinessSteps) => void;
   onBack?: () => void;
}

const schema = z.object({
   razaoSocial: z.string().min(3, "Informe a denominação"),
   capitalSocial: z.string().min(1, "Informe o capital social")
      .refine((val) => {
         const numericString = val.replace(/\./g, "").replace(",", ".");
         const number = Number(numericString);
         return !isNaN(number) && number > 0;
      }, {
         message: "Capital Social deve ser um número válido e maior que zero",
      }),
});

type FormData = z.infer<typeof schema>;

interface WebFile {
   name: string;
   size: number;
   type: string;
   lastModified: number;
   content: string; 
}

export default function Step2({ nextStep, onBack }: StepTwoProps) {
   const { formData, updateFormData } = useBusinessFormStore();
   const [iptuDocumentoFiles, setIptuDocumentoFiles] = useState<WebFile[]>([]);
   const [contratoDeLocacaoDocumentoFiles, setContratoDeLocacaoDocumentoFiles] = useState<WebFile[]>([]);
   const [avcbDocumentoFiles, setAvcbDocumentoFiles] = useState<WebFile[]>([]);
   const navigate = useNavigate();

   const {
      control,
      formState: { isValid, errors },
      handleSubmit,
   } = useForm<FormData>({
      resolver: zodResolver(schema),
      mode: "all",
   });

   const fileToBase64 = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
         const reader = new FileReader();
         reader.readAsDataURL(file);
         reader.onload = () => {
            const base64 = (reader.result as string).split(',')[1];
            resolve(base64);
         };
         reader.onerror = error => reject(error);
      });
   };

   const convertCapitalSocialToNumber = (capitalSocial: string): number => {
      const numericString = capitalSocial.replace(/\./g, "").replace(",", ".");
      return Number(numericString);
   };

   const handleFileUpload = async (setFiles: React.Dispatch<React.SetStateAction<WebFile[]>>) => {
      try {
         const input = document.createElement('input');
         input.type = 'file';
         input.accept = '.pdf';

         input.onchange = async (e) => {
            const target = e.target as HTMLInputElement;
            if (target.files && target.files.length > 0) {
               const file = target.files[0];

               if (file.type !== 'application/pdf') {
                  alert('Por favor, selecione apenas arquivos PDF');
                  return;
               }

               try {
                  const base64Content = await fileToBase64(file);

                  const webFile: WebFile = {
                     name: file.name,
                     size: file.size,
                     type: file.type,
                     lastModified: file.lastModified,
                     content: base64Content
                  };

                  setFiles(prev => [...prev, webFile]);
               } catch (error) {
                  alert('Erro ao processar o arquivo');
                  console.error(error)
               }
            }
         };

         input.click();
      } catch (error) {
         alert('Não foi possível selecionar o arquivo.');
         console.error(error)
      }
   };

   const handleRemoveFile = (index: number, setFiles: React.Dispatch<React.SetStateAction<WebFile[]>>) => {
      setFiles(prev => prev.filter((_, i) => i !== index));
   };

   const onSubmit = handleSubmit(async (data) => {

      if (iptuDocumentoFiles.length === 0 || contratoDeLocacaoDocumentoFiles.length === 0 || avcbDocumentoFiles.length === 0) {
         alert("Atenção: Documentos de IPTU, Contrato de Locação e AVCB são obrigatórios");
         return;
      }

      try {
         const capitalSocialNumber = convertCapitalSocialToNumber(data.capitalSocial);

         const iptuDocs: DocumentationDTO = iptuDocumentoFiles.map(file => ({
            fileName: file.name,
            pdfbase64: file.content,
         }));

         const contratoDocs: DocumentationDTO = contratoDeLocacaoDocumentoFiles.map(file => ({
            fileName: file.name,
            pdfbase64: file.content,
         }));

         const avcbDocs: DocumentationDTO = avcbDocumentoFiles.map(file => ({
            fileName: file.name,
            pdfbase64: file.content,
         }));

         const updatedData = {
            quantidadeDeSocios: formData.quantidadeDeSocios,
            socios: formData.socios,
            razaoSocial: data.razaoSocial,
            capitalSocial: capitalSocialNumber,
            documentos: {
               documentoIptuDocumento: iptuDocs,
               documentoContratoDeLocacaoDocumento: contratoDocs,
               documentoAvcbDocumento: avcbDocs,
            }
         };

         console.log(updatedData)
         updateFormData(updatedData);
         nextStep("step3");
      } catch (error) {
         alert("Erro ao processar os documentos");
         console.error(error)
      }
   });

   const handleBack = () => {
      console.log("ta entrando");
      if (onBack) {
         onBack(); 
      } else {
         navigate("/register-web");
      }
   };


   return (
      <S.Container>
         <S.ContentHeader>
            <S.IconToGoBack onClick={handleBack}>
               <IoChevronBack size={28} color="#FFFFFF" />
            </S.IconToGoBack>

            <S.LogoToGoBack>
               <S.LogoContainer>
                  <S.LogoLybber src={lybber} alt="Lybber Logo" />
               </S.LogoContainer>
            </S.LogoToGoBack>

            <S.Title>Preencha com seus dados cadastrais!</S.Title>
            <S.Subtitle>Passo 1 de 3</S.Subtitle>
         </S.ContentHeader>

         <S.ContentBody>
            <AlertBox
               type="warning"
               message="Atenção: O documento devem estar no formato PDF"
            />

            <S.StyledText>
               IPTU – 2024 ou 2025– Pagina externa (Capa) com dados do imóvel – Cópia Simples, do local onde será estabelecido a empresa (obrigatório)
            </S.StyledText>

            <S.TouchableUpload onClick={() => handleFileUpload(setIptuDocumentoFiles)}>
               <FaFileUpload size={30} color="#FFF" />
               <span>Escolha um arquivo</span>
            </S.TouchableUpload>

            {iptuDocumentoFiles.map((file, index) => (
               <S.UploadedFile key={`${file.name}-${index}`}>
                  <S.UploadedFileStartContent>
                     <IoDocument size={24} color="#666" />
                     <S.UploadedFileName>{file.name}</S.UploadedFileName>
                  </S.UploadedFileStartContent>
                  <S.TouchableUploadedFileRemove
                     onClick={() => handleRemoveFile(index, setIptuDocumentoFiles)}
                  >
                     <IoClose size={26} color="#FF4444" />
                  </S.TouchableUploadedFileRemove>
               </S.UploadedFile>
            ))}

            <S.StyledText>
               Cópia do Contrato de Locação, as assinaturas deverão estar com firma reconhecida OU Escritura em nome do sócio.(obrigatório)
            </S.StyledText>

            <S.TouchableUpload onClick={() => handleFileUpload(setContratoDeLocacaoDocumentoFiles)}>
               <FaFileUpload size={30} color="#FFF" />
               <span>Escolha um arquivo</span>
            </S.TouchableUpload>

            {contratoDeLocacaoDocumentoFiles.map((file, index) => (
               <S.UploadedFile key={`${file.name}-${index}`}>
                  <S.UploadedFileStartContent>
                     <IoDocument size={24} color="#666" />
                     <S.UploadedFileName>{file.name}</S.UploadedFileName>
                  </S.UploadedFileStartContent>
                  <S.TouchableUploadedFileRemove
                     onClick={() => handleRemoveFile(index, setContratoDeLocacaoDocumentoFiles)}
                  >
                     <IoClose size={26} color="#FF4444" />
                  </S.TouchableUploadedFileRemove>
               </S.UploadedFile>
            ))}

            <S.StyledText>
               Cópia do AVCB do imóvel - vigente (obrigatório)
            </S.StyledText>

            <S.TouchableUpload onClick={() => handleFileUpload(setAvcbDocumentoFiles)}>
               <FaFileUpload size={30} color="#FFF" />
               <span>Escolha um arquivo</span>
            </S.TouchableUpload>

            {avcbDocumentoFiles.map((file, index) => (
               <S.UploadedFile key={`${file.name}-${index}`}>
                  <S.UploadedFileStartContent>
                     <IoDocument size={24} color="#666" />
                     <S.UploadedFileName>{file.name}</S.UploadedFileName>
                  </S.UploadedFileStartContent>
                  <S.TouchableUploadedFileRemove
                     onClick={() => handleRemoveFile(index, setAvcbDocumentoFiles)}
                  >
                     <IoClose size={26} color="#FF4444" />
                  </S.TouchableUploadedFileRemove>
               </S.UploadedFile>
            ))}

            <Input
               labelColor="INPUT_LABEL_WHITE"
               label="Denominação da Razão Social (Nome da Empresa)"
               fieldName="razaoSocial"
               control={control}
               error={errors.razaoSocial?.message}
               placeholder="Digite o nome"
            />

            <Input
               labelColor="INPUT_LABEL_WHITE"
               label="Valor do Capital Social:"
               fieldName="capitalSocial"
               control={control}
               error={errors.capitalSocial?.message}
               placeholder="Ex: 1000,00"
               mask="currency"
            />

         </S.ContentBody>

         <S.ContentFooter>
            <ButtonPersonalizado
               title="Continuar"
               onPress={onSubmit}
               style={{ marginBottom: 20, width: '100%' }}
               disabled={!isValid}
            />
         </S.ContentFooter>
      </S.Container>
   );
}