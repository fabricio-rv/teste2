import { useEffect, useState } from "react";
import * as S from "./styles";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import lybber from "../../../assets/LogoLarge.png"
import { IPagesRegister } from "@/pages/Register";
import useRegisterStore from "../../../store/registes";
import { atividadeRegistro } from "../../../utils/consts";
import InputSelect from "../../../components/input/inputSelect";
import persistenceService from "../../../services/persistenceService";
import Checkbox from "../../../utils/checkbox/index";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import { RastreioUsuarioService } from "../../../services/rastreioUsuarioService";
import { httpClientInstance } from "../../../services/httpClientInstance";


const schema = z.object({
   atividadeRegistro: z
      .number()
      .min(1, "Campo obrigatório")
      .refine((value) => {
         return atividadeRegistro.some(item => item.value === value);
      }, "Opção inválida."),
});

type FormData = z.infer<typeof schema>;
type StepTwoProps = {
   nextPage: (page_id: IPagesRegister) => void;
   onRegistrationComplete?: () => void;
};

export default function Step2({ nextPage }: StepTwoProps) {
   const { setAtividadeRegistro, getDadosCompletos, atividadeRegistro: storedAtividade } = useRegisterStore();
   const [aceitouTermos, setAceitouTermos] = useState(false);
   const [mostrarTermos, setMostrarTermos] = useState(false);
   const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);
   const storeData = useRegisterStore.getState().getDadosCompletos();

   const {
      control,
      handleSubmit,
      formState: { errors },
      watch,
      setValue,
   } = useForm<FormData>({
      resolver: zodResolver(schema),
      defaultValues: {
         atividadeRegistro: storedAtividade ? parseInt(storedAtividade) : undefined,
      }
   });

   const watchedAtividade = watch('atividadeRegistro');

   const isButtonEnabled = watchedAtividade && watchedAtividade > 0 && aceitouTermos;

   useEffect(() => {
      loadSavedData();
   }, []);

   useEffect(() => {
      if (watchedAtividade || aceitouTermos) {
         saveCurrentData();
      }
   }, [watchedAtividade, aceitouTermos]);

   useEffect(() => {
      return () => {
         saveCurrentData();
      };
   }, []);

   const loadSavedData = async () => {
      try {
         const savedProgress = await persistenceService.loadProgress();

         if (savedProgress?.formData.step2) {
            const { atividadeRegistro } = savedProgress.formData.step2;

            if (atividadeRegistro) {
               const atividadeNumber = parseInt(atividadeRegistro);
               setValue('atividadeRegistro', atividadeNumber);
               setAtividadeRegistro(atividadeRegistro);
            }
         }
      } catch (error) {
         console.error('Erro ao carregar dados salvos do Step2:', error);
      }
   };

   const saveCurrentData = async () => {
      try {
         const formData = getDadosCompletos();
         const currentAtividade = watchedAtividade;

         const step2Data = {
            atividadeRegistro: currentAtividade ? String(currentAtividade) : formData.atividadeRegistro,
            aceitouTermos: aceitouTermos,
         };

         if (step2Data.atividadeRegistro || step2Data.aceitouTermos) {
            const currentProgress = await persistenceService.loadProgress() || {
               currentPage: "step2",
               formData: {},
               timestamp: Date.now(),
            };

            const updatedProgress = {
               ...currentProgress,
               formData: {
                  ...currentProgress.formData,
                  step2: step2Data,
               },
               timestamp: Date.now(),
            };

            await persistenceService.saveProgress(updatedProgress);
         }
      } catch (error) {
         console.error('Erro ao salvar dados do Step2:', error);
      }
   };

   const handleAtividadeChange = ({ value }: { value: string }) => {
      const valueNumber = parseInt(value);
      setValue('atividadeRegistro', valueNumber);
   };

   const handleTermosChange = () => {
      setAceitouTermos(!aceitouTermos);
   };

   const toggleMostrarTermos = () => {
      setMostrarTermos(!mostrarTermos);
   };

   const enviarDadosParaServidor = async () => {
      try {
         const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);

         const dadosParaEnviar = {
            nome: storeData.fullName,
            email: storeData.email,
            contato: phoneNumberFormatted,
            tela: "5",
            dataRastreio: new Date(),
            cidade: storeData.endereco.cidade,
            estado: storeData.endereco.estado
         };

         await rastreioUsuarioService.exec(dadosParaEnviar);

         return true;
      } catch (error) {
         console.error('Erro ao enviar dados para o servidor:', error);
         throw error;
      }
   };

   function onSubmit() {

      handleSubmit((onValid) => {
         const atividadeString = String(onValid.atividadeRegistro);
         setAtividadeRegistro(atividadeString);

         saveCurrentData().then(() => {
            if (onValid.atividadeRegistro === 13) {
               enviarDadosParaServidor();
                nextPage("atividadeNaoRealizada");
            } else {
                nextPage("planos");
            }
         });
      })();
   }

   function onSubmitToGoBack() {
      saveCurrentData().then(() => {
         nextPage("step3");
      });
   }

   function onSubmitToGoBackTermo() {
      setMostrarTermos(false)
   }

   if (mostrarTermos) {
      return (
         <S.TermosFullScreen>
            <S.TermosHeader>
               <S.HeaderTopTermo>
                  <S.LogoToGoBackTermo onClick={onSubmitToGoBackTermo}>
                     <S.BackArrowTermo>‹</S.BackArrowTermo>
                  </S.LogoToGoBackTermo>
                  <S.TermosTitle>Política de Privacidade</S.TermosTitle>
               </S.HeaderTopTermo>
            </S.TermosHeader>

            <S.TermosContentFull>
               <S.TermosTitleMain>TERMO DE CONSENTIMENTO E POLÍTICA DE PRIVACIDADE</S.TermosTitleMain>
               <S.TermosSubtitle>LYBBER GESTÃO FINANCEIRA</S.TermosSubtitle>
               <S.TermosInfo>Controlador dos Dados: CONSULT ASSESSORIA CONTÁBIL</S.TermosInfo>

               <S.TermoItem>
                  <S.TermoItemTitle>1. Introdução</S.TermoItemTitle>
                  <S.TermoItemText>
                     Ao utilizar nosso aplicativo e marcar a opção "Li e Concordo", você, USUÁRIO, declara ter lido, compreendido e aceito integralmente os termos deste documento, consentindo de forma livre, informada e inequívoca com o tratamento de seus dados pessoais para as finalidades abaixo descritas, nos termos da Lei Geral de Proteção de Dados (LGPD).
                  </S.TermoItemText>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>2. Quais Dados Coletamos e Por Quê?</S.TermoItemTitle>
                  <S.TermoItemText>
                     Para fornecer nossos serviços contábeis e financeiros, tratamos os seguintes dados:
                  </S.TermoItemText>

                  <S.TermoSubItem>
                     <S.TermoSubItemTitle>Dados Pessoais Identificáveis:</S.TermoSubItemTitle>
                     <S.TermoItemText>Nome completo, CPF, RG, data de nascimento, nacionalidade.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Finalidade:</S.TermoBold> Identificação do usuário e constituição do cadastro; Cumprimento de obrigações legais perante a Receita Federal e outros órgãos reguladores..</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Base Legal:</S.TermoBold> Consentimento; Cumprimento de obrigação legal.</S.TermoItemText>
                  </S.TermoSubItem>

                  <S.TermoSubItem>
                     <S.TermoSubItemTitle>Dados de Contato:</S.TermoSubItemTitle>
                     <S.TermoItemText>E-mail, telefone, endereço residencial e comercial.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Finalidade:</S.TermoBold> Comunicação sobre o serviço, envio de notificações, alertas financeiros e suporte ao cliente.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Base Legal:</S.TermoBold> Consentimento; Execução de contrato.</S.TermoItemText>
                  </S.TermoSubItem>

                  <S.TermoSubItem>
                     <S.TermoSubItemTitle>Dados Financeiros e Patrimoniais:</S.TermoSubItemTitle>
                     <S.TermoItemText>Renda, movimentação bancária, declarações de imposto de renda, bens e direitos, débitos e créditos.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Finalidade:</S.TermoBold> Prestação dos serviços contábeis; Elaboração de declarações e obrigações acessórias; Análise financeira e oferecimento de insights personalizados.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Base Legal:</S.TermoBold> Execução de contrato; Consentimento.</S.TermoItemText>
                  </S.TermoSubItem>

                  <S.TermoSubItem>
                     <S.TermoSubItemTitle>Dados Sensíveis (quando estritamente necessário):</S.TermoSubItemTitle>
                     <S.TermoItemText>Filiação sindical (para descontos em folha de pagamento).</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Finalidade:</S.TermoBold> Exclusivamente para o cumprimento de obrigações legais específicas da área trabalhista e previdenciária.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Base Legal:</S.TermoBold> Cumprimento de obrigação legal.</S.TermoItemText>
                  </S.TermoSubItem>

                  <S.TermoSubItem>
                     <S.TermoSubItemTitle>Dados de Navegação:</S.TermoSubItemTitle>
                     <S.TermoItemText>IP, tipo de dispositivo, logs de acesso, cookies.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Finalidade:</S.TermoBold> Melhoria da segurança, experiência do usuário e funcionalidades do aplicativo.</S.TermoItemText>
                     <S.TermoItemText><S.TermoBold>Base Legal:</S.TermoBold> Legítimo interesse; Consentimento.</S.TermoItemText>
                  </S.TermoSubItem>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>3. Compartilhamento de Dados</S.TermoItemTitle>
                  <S.TermoItemText>
                     Seus dados <S.TermoBold>NÃO</S.TermoBold> serão comercializados. O compartilhamento ocorrerá <S.TermoBold>APENAS</S.TermoBold> nas seguintes situações:
                  </S.TermoItemText>
                  <S.TermoItemText><S.TermoBold> • Com autoridades fiscais, legais ou judiciais </S.TermoBold>(Receita Federal, Secretarias da Fazenda, etc.) para cumprimento de obrigações legais.</S.TermoItemText>
                  <S.TermoItemText><S.TermoBold>• Com prestadores de serviços terceirizados </S.TermoBold>(ex.: empresas de hospedagem de dados - cloud computing), que estarão obrigados por contrato a seguir as regras da LGPD.</S.TermoItemText>
                  <S.TermoItemText><S.TermoBold>• Com seu expresso consentimento </S.TermoBold> para uma finalidade específica.</S.TermoItemText>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>4. Seus Direitos como Titular de Dados</S.TermoItemTitle>
                  <S.TermoItemText>De acordo com a LGPD, você tem o direito de:</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Confirmar e Acessar:</S.TermoBold> Solicitar a confirmação da existência de tratamento e acesso aos seus dados.</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Corrigir:</S.TermoBold> Solicitar a correção de dados incompletos, inexatos ou desatualizados.</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Eliminar:</S.TermoBold> Solicitar a exclusão de dados tratados com base no seu consentimento.</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Portar:</S.TermoBold> Solicitar a portabilidade dos dados a outro fornecedor de serviço.</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Informar sobre o Compartilhamento:</S.TermoBold> Obter informações sobre com quem seus dados foram compartilhados.</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Revogar o Consentimento:</S.TermoBold> A qualquer momento, você pode revogar seu consentimento para tratamentos baseados nesta hipótese, solicitando via canal de atendimento abaixo. Esta revogação não invalidará tratamentos anteriormente realizados.</S.TermoItemText>
                  <S.TermoItemText>• <S.TermoBold>Solicitar a Anonimização ou Bloqueio:</S.TermoBold> Solicitar a anonimização, bloqueio ou eliminação de dados desnecessários ou excessivos.</S.TermoItemText>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>5. Segurança dos Dados</S.TermoItemTitle>
                  <S.TermoItemText>
                     Adotamos medidas técnicas e administrativas para proteger seus dados contra acessos não autorizados, situações acidentais ou ilícitas de destruição, perda, alteração, comunicação ou difusão. Seus dados financeiros mais sensíveis são criptografados.
                  </S.TermoItemText>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>6. Tempo de Armazenamento</S.TermoItemTitle>
                  <S.TermoItemText>
                     Manteremos seus dados pelo tempo necessário para cumprir as finalidades descritas, respeitando o prazo legal mínimo de guarda de documentos contábeis (5 anos, podendo ser superior conforme a legislação específica). Após esse período, os dados serão anonimizados ou eliminados de forma segura.
                  </S.TermoItemText>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>7. Do Consentimento e Aceitação</S.TermoItemTitle>
                  <S.TermoItemText>
                     Ao clicar em <S.TermoBold>"LI E CONCORDO"</S.TermoBold>, você:
                  </S.TermoItemText>
                  <S.TermoItemText>• Declara-se ciente e concorda com todas as disposições deste Termo.</S.TermoItemText>
                  <S.TermoItemText>• Autoriza o tratamento de seus dados pessoais para as finalidades legítimas e específicas aqui descritas.</S.TermoItemText>
                  <S.TermoItemText>• Reconhece que a não concordância impossibilitará a utilização das funcionalidades principais do aplicativo.</S.TermoItemText>
               </S.TermoItem>

               <S.TermoItem>
                  <S.TermoItemTitle>8. Contato do Encarregado (DPO)</S.TermoItemTitle>
                  <S.TermoItemText>
                     Para exercer seus direitos ou sanar dúvidas sobre o tratamento de seus dados, entre em contato com nosso Encarregado de Proteção de Dados (DPO):
                  </S.TermoItemText>
                  <S.TermoItemText><S.TermoBold>• E-mail:</S.TermoBold> suporte@lybber.com.br</S.TermoItemText>
               </S.TermoItem>
            </S.TermosContentFull>
         </S.TermosFullScreen>
      );
   }

   return (
      <>
         <S.ContentHeader>
            <S.HeaderTop>
               <S.LogoToGoBack onClick={onSubmitToGoBack}>
                  <S.BackArrow>‹</S.BackArrow>
               </S.LogoToGoBack>

               <S.LogoContainer>
                  <S.LogoLybber src={lybber} alt="Lybber" />
               </S.LogoContainer>
            </S.HeaderTop>

            <S.Title>Fale mais sobre você!</S.Title>
         </S.ContentHeader>

         <S.ContentBody>
            <InputSelect
               label="Qual atividade você exerce?"
               labelColor="INPUT_LABEL_WHITE"
               fieldName="atividadeRegistro"
               data={atividadeRegistro}
               control={control}
               error={errors.atividadeRegistro?.message}
               placeholder="Selecione a atividade"
               onChange={handleAtividadeChange}
            />

            <S.TermsContainer>
               <S.CheckboxContainer onClick={handleTermosChange}>
                  <Checkbox
                     checked={aceitouTermos}
                     onChange={handleTermosChange}
                     variant="white"
                  >
                     {" "}
                  </Checkbox>
               </S.CheckboxContainer>
               <S.TermsText onClick={handleTermosChange}>
                  Li e aceito a{" "}
                  <S.TermsLink onClick={toggleMostrarTermos}>
                     Política de Privacidade
                  </S.TermsLink>
               </S.TermsText>
            </S.TermsContainer>
         </S.ContentBody>

         <S.ContentFooter>
            <ButtonPersonalizado
               title="Continuar"
               onPress={onSubmit}
               style={{ marginBottom: 20 }}
               disabled={!isButtonEnabled}
            />
         </S.ContentFooter>
      </>
   );
}