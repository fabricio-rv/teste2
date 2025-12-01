// import { useNavigation } from "@react-navigation/native";
// import React from "react";
// import * as S from "./styles"
// import { ButtonPersonalizado } from "@/components/form/buttons/ButtonPersonalizado/ButtonPersonalizado";
// import lybber from "@assets/images/LogoLarge.png";
// import { useForm } from "react-hook-form";
// import { z } from "zod";
// import { zodResolver } from "@hookform/resolvers/zod";
// import FullScreen from "@/components/ScreenContainer";
// import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
// import { ContentFooter } from "../styles";
// import { validarNumeroCelular } from "@/utils/validators/number";
// import Input from "@/components/form/inputs/inputText";
// import { PersonalData, usePersonalData } from "@/contexts/PersonalDataContext";
// import { useTheme } from "styled-components";
// import { Ionicons } from "@expo/vector-icons";
// import { PickerCard } from "@/components/form/inputs/pickerCard";
// import { funcionariosAtivos, temPendencia, teveContador, teveFuncionarios } from "@/utils/consts";


// const schema = z.discriminatedUnion("teveContador", [
//    z.object({
//       teveContador: z.literal(false),
//       nome: z.string().nullable().optional(),
//       telefone: z.string().nullable().optional(),
//       email: z.string().nullable().optional(),
//       teveFuncionariosUltimosDozeMeses: z.boolean({
//          required_error: "É obrigatório informar se teve funcionários",
//       }),
//       temFuncionariosAtivos: z.boolean({
//          required_error: "É obrigatório informar se tem funcionários ativos",
//       }),
//       pendencia: z.number({
//          required_error: "É obrigatório informar sobre pendências",
//          invalid_type_error: "Selecione uma opção válida",
//       }).min(1, "É obrigatório a resposta"),
//    }),
//    z.object({
//       teveContador: z.literal(true),
//       nome: z.string().min(1, "Por favor, informe o nome completo do contador."),
//       telefone: z.string().refine(validarNumeroCelular, {
//          message: "Formato de telefone inválido. Use +55 (XX) XXXX-XXXX",
//       }),
//       email: z.string().email("Digite um e-mail válido"),
//       teveFuncionariosUltimosDozeMeses: z.boolean({
//          required_error: "É obrigatório informar se teve funcionários",
//       }),
//       temFuncionariosAtivos: z.boolean({
//          required_error: "É obrigatório informar se tem funcionários ativos",
//       }),
//       pendencia: z.number({
//          required_error: "É obrigatório informar sobre pendências",
//          invalid_type_error: "Selecione uma opção válida",
//       }).min(1, "É obrigatório a resposta"),
//    }),
// ]);



// type FormData = z.infer<typeof schema>;


// export default function Step1() {

//    const { setPersonalData } = usePersonalData();
//    const navigation = useNavigation();
//    const { COLORS } = useTheme();
//    const { setValue, trigger } = useForm<FormData>();
   
//    const {
//       formState: { isValid, errors },
//       control,
//       handleSubmit,
//       watch
//    } = useForm<FormData>({
//       resolver: zodResolver(schema),
//       mode: "all",
//       defaultValues: {
//          nome: "",
//          telefone: "",
//          email: "",
//          teveContador: undefined,
//          teveFuncionariosUltimosDozeMeses: undefined,
//          temFuncionariosAtivos: undefined,
//          pendencia: undefined,
//       },
//    });

//    const teveContadorValue = watch("teveContador");


//    React.useEffect(() => {
//       if (teveContadorValue === false) {
//          setValue("nome", "", { shouldValidate: true });
//          setValue("telefone", "", { shouldValidate: true });
//          setValue("email", "", { shouldValidate: true });
//          trigger(); 
//       }
//    }, [teveContadorValue, setValue, trigger]);

//    const onSubmit = handleSubmit(async (data) => {
//       const processedData: PersonalData = {
//          teveContador: data.teveContador,
//          contadorAntigo: {
//             nome: data.nome || "",
//             telefone: (data.telefone || "").replace(/\D/g, ''),
//             email: data.email || "",
//          },
//          teveFuncionariosUltimosDozeMeses: data.teveFuncionariosUltimosDozeMeses,
//          temFuncionariosAtivos: data.temFuncionariosAtivos,
//          pendencia: data.pendencia,
//       };

//       setPersonalData(processedData);
//       navigation.navigate("SearchCompany");
//    });

//    function onSubmitToGoBack() {
//       navigation.navigate("RegisterBusiness");
//    };

//    return (
//       <FullScreen backgroundColor="BLACK" type="Form">
//          <KeyboardAwareScrollView
//             contentContainerStyle={{ flexGrow: 1 }}
//             keyboardShouldPersistTaps="handled"
//             enableOnAndroid={true}
//             extraScrollHeight={20}
//             enableAutomaticScroll={true}
//          >
//             <S.Container>
//                <S.ContentHeader>
//                   <S.IconToGoBack onPress={onSubmitToGoBack}>
//                      <Ionicons
//                         name="chevron-back"
//                         size={28}
//                         color={COLORS.WHITE}
//                      />
//                   </S.IconToGoBack>

//                   <S.LogoToGoBack>
//                      <S.LogoContainer>
//                         <S.LogoLybber source={lybber} resizeMode="contain" />
//                      </S.LogoContainer>
//                   </S.LogoToGoBack>

//                   <S.Title>Preencha os dados cadastrais!</S.Title>
//                   <S.Subtitle>Passo 1 de 5</S.Subtitle>
                  
//                </S.ContentHeader>

//                <S.ContentBody >

//                   <PickerCard
//                      label="Sua empresa teve contador?"
//                      fieldName="teveContador"
//                      control={control}
//                      data={teveContador}
//                      placeholder="Selecione"
//                      error={errors.teveContador?.message}
//                      labelColor="#FFFFFF"
//                   />

//                   {teveContadorValue === true && (
//                      <>
//                         <Input
//                            labelColor="INPUT_LABEL_WHITE"
//                            label="Qual nome do contador?"
//                            iconSize={25}
//                            autoCorrect={false}
//                            autoCapitalize="words"
//                            secureTextEntry={false}
//                            iconName="person"
//                            keyboardType="default"
//                            fieldName="nome"
//                            control={control}
//                            error={errors.nome?.message}
//                            placeholder=" Coloque o nome"
//                         />

//                         <Input
//                            labelColor="INPUT_LABEL_WHITE"
//                            label="Qual email do contador?"
//                            iconSize={25}
//                            autoCorrect={false}
//                            autoCapitalize="none"
//                            secureTextEntry={false}
//                            iconName="mail"
//                            keyboardType="email-address"
//                            fieldName="email"
//                            control={control}
//                            error={errors.email?.message}
//                            placeholder="example@example.com"
//                         />

//                         <Input
//                            labelColor="INPUT_LABEL_WHITE"
//                            label="Qual o número de celular do contador?"
//                            iconSize={25}
//                            mask="phone"
//                            autoCorrect={false}
//                            autoCapitalize="none"
//                            secureTextEntry={false}
//                            iconName="call"
//                            keyboardType="phone-pad"
//                            fieldName="telefone"
//                            control={control}
//                            error={errors.telefone?.message}
//                            placeholder="+55 (55) 95555-5555"
//                         />
//                      </>
//                   )}

//                   <PickerCard
//                      label="Sua empresa teve funcionários nos últmos 12 meses?"
//                      fieldName="teveFuncionariosUltimosDozeMeses"
//                      control={control}
//                      data={teveFuncionarios}
//                      placeholder="Selecione"
//                      error={errors.teveFuncionariosUltimosDozeMeses?.message}
//                      labelColor="#FFFFFF"
//                   />

//                   <PickerCard
//                      label="Sua empresa teve funcionários ativos?"
//                      fieldName="temFuncionariosAtivos"
//                      control={control}
//                      data={funcionariosAtivos}
//                      placeholder="Selecione"
//                      error={errors.temFuncionariosAtivos?.message}
//                      labelColor="#FFFFFF"
//                   />

//                   <PickerCard
//                      label="Sua empresa possui pendência que precisa ser regularizada?"
//                      fieldName="pendencia"
//                      control={control}
//                      data={temPendencia}
//                      placeholder="Selecione"
//                      error={errors.pendencia?.message}
//                      labelColor="#FFFFFF"
//                   />

//                </S.ContentBody>
//                <ContentFooter>
//                   <ButtonPersonalizado
//                      title="Continuar"
//                      onPress={onSubmit}
//                      style={{ marginBottom: 20 }}
//                      disabled={!isValid || teveContadorValue === undefined}
//                   />
//                </ContentFooter>
//             </S.Container>
//          </KeyboardAwareScrollView>

//       </FullScreen>
//    );
// }

// import { useEffect, useState } from "react";
// import { useForm } from "react-hook-form";
// import { zodResolver } from "@hookform/resolvers/zod";
// import { useNavigate } from "react-router-dom";
// import lybber from "@/assets/LogoLarge.png";
// import { ButtonPersonalizado } from "@/components/button/ButtonPersonalizado/ButtonPersonalizado";
// import Input from "@/components/input/inputText";
// import InputSelect from "@/components/input/inputSelect";
// import { IOpenBusinessSteps } from "../OpenBusiness";
// import * as S from "./styles";
// import { IoChevronBack } from "react-icons/io5";
// import { step1Schema, Step1FormData } from "./schemas/step1.schema";
// import { usePersonalData } from "@/contexts/PersonalDataContext";

// interface Step1Props {
//    nextStep: (step: IOpenBusinessSteps) => void;
//    onBack?: () => void;
// }

// // Dados para os selects (mantenha os mesmos do seu código)
// const teveContador = [
//    { label: "Sim", value: "true" },
//    { label: "Não", value: "false" }
// ];

// const teveFuncionarios = [
//    { label: "Sim", value: "true" },
//    { label: "Não", value: "false" }
// ];

// const funcionariosAtivos = [
//    { label: "Sim", value: "true" },
//    { label: "Não", value: "false" }
// ];

// const temPendencia = [
//    { label: "Sim", value: 1 },
//    { label: "Não", value: 0 }
// ];

// export default function Step1({ nextStep, onBack }: Step1Props) {
//    const { setPersonalData } = usePersonalData();
//    const navigate = useNavigate();
//    const [teveContadorValue, setTeveContadorValue] = useState<boolean | undefined>(undefined);

//    const {
//       formState: { isValid, errors },
//       control,
//       handleSubmit,
//       watch,
//       setValue,
//       trigger,
//    } = useForm<Step1FormData>({
//       resolver: zodResolver(step1Schema),
//       mode: "all",
//       defaultValues: {
//          nome: "",
//          telefone: "",
//          email: "",
//          teveContador: undefined,
//          teveFuncionariosUltimosDozeMeses: undefined,
//          temFuncionariosAtivos: undefined,
//          pendencia: undefined,
//       },
//    });

//    const watchedTeveContador = watch("teveContador");

//    useEffect(() => {
//       setTeveContadorValue(watchedTeveContador);
//    }, [watchedTeveContador]);

//    useEffect(() => {
//       if (teveContadorValue === false) {
//          setValue("nome", "", { shouldValidate: true });
//          setValue("telefone", "", { shouldValidate: true });
//          setValue("email", "", { shouldValidate: true });
//          trigger();
//       }
//    }, [teveContadorValue, setValue, trigger]);

//    const onSubmit = handleSubmit(async (data) => {
//       try {
//          const processedData = {
//             teveContador: data.teveContador,
//             contadorAntigo: {
//                nome: data.nome || "",
//                telefone: (data.telefone || "").replace(/\D/g, ''),
//                email: data.email || "",
//             },
//             teveFuncionariosUltimosDozeMeses: data.teveFuncionariosUltimosDozeMeses,
//             temFuncionariosAtivos: data.temFuncionariosAtivos,
//             pendencia: data.pendencia,
//          };

//          setPersonalData(processedData);
//          // Próximo passo - você pode ajustar conforme seu fluxo
//          // navigation.navigate("SearchCompany");
//          nextStep("step2"); // ou o próximo step do seu fluxo
//       } catch (error) {
//          console.error("Erro ao processar dados:", error);
//          alert("Erro ao processar dados");
//       }
//    });

//    const handleBack = () => {
//       if (onBack) {
//          onBack();
//       } else {
//          navigate(-1);
//       }
//    };

//    return (
//       <S.Container>
//          <S.ContentHeader>
//             <S.IconToGoBack onClick={handleBack}>
//                <IoChevronBack size={28} color="#FFFFFF" />
//             </S.IconToGoBack>

//             <S.LogoToGoBack>
//                <S.LogoContainer>
//                   <S.LogoLybber src={lybber} alt="Lybber Logo" />
//                </S.LogoContainer>
//             </S.LogoToGoBack>

//             <S.Title>Preencha os dados cadastrais!</S.Title>
//             <S.Subtitle>Passo 1 de 5</S.Subtitle>
//          </S.ContentHeader>

//          <S.ContentBody>
//             <InputSelect
//                label="Sua empresa teve contador?"
//                fieldName="teveContador"
//                control={control}
//                data={teveContador}
//                placeholder="Selecione"
//                error={errors.teveContador?.message}
//                labelColor="INPUT_LABEL_WHITE"
//                onChange={(value) => {
//                   // Converte string para boolean
//                   const boolValue = value === "true";
//                   setValue("teveContador", boolValue, { shouldValidate: true });
//                }}
//             />

//             {teveContadorValue === true && (
//                <>
//                   <Input
//                      labelColor="INPUT_LABEL_WHITE"
//                      label="Qual nome do contador?"
//                      fieldName="nome"
//                      control={control}
//                      error={errors.nome?.message}
//                      placeholder="Coloque o nome"
//                   />

//                   <Input
//                      labelColor="INPUT_LABEL_WHITE"
//                      label="Qual email do contador?"
//                      fieldName="email"
//                      control={control}
//                      error={errors.email?.message}
//                      placeholder="example@example.com"
//                   />

//                   <Input
//                      labelColor="INPUT_LABEL_WHITE"
//                      label="Qual o número de celular do contador?"
//                      fieldName="telefone"
//                      control={control}
//                      error={errors.telefone?.message}
//                      placeholder="+55 (55) 95555-5555"
//                      mask="phone"
//                   />
//                </>
//             )}

//             <InputSelect
//                label="Sua empresa teve funcionários nos últmos 12 meses?"
//                fieldName="teveFuncionariosUltimosDozeMeses"
//                control={control}
//                data={teveFuncionarios}
//                placeholder="Selecione"
//                error={errors.teveFuncionariosUltimosDozeMeses?.message}
//                labelColor="INPUT_LABEL_WHITE"
//                onChange={(value) => {
//                   setValue("teveFuncionariosUltimosDozeMeses", value === "true", { shouldValidate: true });
//                }}
//             />

//             <InputSelect
//                label="Sua empresa teve funcionários ativos?"
//                fieldName="temFuncionariosAtivos"
//                control={control}
//                data={funcionariosAtivos}
//                placeholder="Selecione"
//                error={errors.temFuncionariosAtivos?.message}
//                labelColor="INPUT_LABEL_WHITE"
//                onChange={(value) => {
//                   setValue("temFuncionariosAtivos", value === "true", { shouldValidate: true });
//                }}
//             />

//             <InputSelect
//                label="Sua empresa possui pendência que precisa ser regularizada?"
//                fieldName="pendencia"
//                control={control}
//                data={temPendencia}
//                placeholder="Selecione"
//                error={errors.pendencia?.message}
//                labelColor="INPUT_LABEL_WHITE"
//                onChange={(value) => {
//                   setValue("pendencia", Number(value), { shouldValidate: true });
//                }}
//             />
//          </S.ContentBody>

//          <S.ContentFooter>
//             <ButtonPersonalizado
//                title="Continuar"
//                onPress={onSubmit}
//                style={{ marginBottom: 20, width: '100%' }}
//                disabled={!isValid || teveContadorValue === undefined}
//             />
//          </S.ContentFooter>
//       </S.Container>
//    );
// }
