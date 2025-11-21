import { IPagesRegister } from "../../../pages/register/Resgister";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { IoCall, IoIdCard, IoMail, IoPerson } from "react-icons/io5";
import lybber from "../../../assets/LogoLarge.png";
import { httpClientInstance } from "../../../services/httpClientInstance";
import persistenceService from "../../../services/register/persistenceService";
import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
import useRegisterStore from "../../../store/registes";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import { ButtonPersonalizado } from "../../button/ButtonPersonalizado/ButtonPersonalizado";
import Input from "../../input/inputText";
import { Step1FormData, step1Schema } from "./schemas";
import * as S from "./styles";

type StepOneProps = {
    nextPage: (page_id: IPagesRegister) => void;
    onRegistrationComplete?: () => void;
};

export default function Step1({ nextPage }: StepOneProps) {
    const { setFullName, setEmail, setPhoneNumber, setCPF, getDadosCompletos } = useRegisterStore();

    const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);

    const {
        control,
        handleSubmit,
        formState: { errors },
        watch,
        setValue,
    } = useForm<Step1FormData>({
        resolver: zodResolver(step1Schema),
    });

    const watchedFields = watch();

    useEffect(() => {
        loadSavedData();
    }, []);

    useEffect(() => {
        const subscription = watch(() => {
            saveCurrentData();
        });
        return () => subscription.unsubscribe();
    }, [watch]);

    useEffect(() => {
        return () => {
            saveCurrentData();
        };
    }, []);

    const loadSavedData = async () => {
        try {
            const savedProgress = await persistenceService.loadProgress();

            if (savedProgress?.formData.step1) {
                const { fullName, cpf, email, phoneNumber } = savedProgress.formData.step1;

                if (fullName) setValue("fullName", fullName);
                if (cpf) setValue("cpf", cpf);
                if (email) setValue("email", email);
                if (phoneNumber) setValue("phoneNumber", phoneNumber);
                if (fullName) setFullName(fullName);
                if (email) setEmail(email);
                if (phoneNumber) setPhoneNumber(phoneNumber);
                if (cpf) setCPF(cpf);
            }
        } catch (error) {
            console.error("Erro ao carregar dados salvos do Step1:", error);
        }
    };

    const saveCurrentData = async () => {
        try {
            const formData = getDadosCompletos();
            const currentFormValues = watchedFields;

            const step1Data = {
                fullName: currentFormValues.fullName || formData.fullName,
                cpf: currentFormValues.cpf || formData.cpf,
                email: currentFormValues.email || formData.email,
                phoneNumber: currentFormValues.phoneNumber || formData.phoneNumber,
            };

            if (step1Data.fullName || step1Data.cpf || step1Data.email || step1Data.phoneNumber) {
                const currentProgress = (await persistenceService.loadProgress()) || {
                    currentPage: "step1",
                    formData: {},
                    timestamp: Date.now(),
                };

                const updatedProgress = {
                    ...currentProgress,
                    formData: {
                        ...currentProgress.formData,
                        step1: step1Data,
                    },
                    timestamp: Date.now(),
                };

                await persistenceService.saveProgress(updatedProgress);
            }
        } catch (error) {
            console.error("Erro ao salvar dados do Step1:", error);
        }
    };

    const enviarDadosParaServidor = async (dados: Step1FormData) => {
        try {

            const phoneNumberFormatted = dados.phoneNumber
                ? formatNumeroCelular(dados.phoneNumber)
                : "";

            const dadosParaEnviar = {
                nome: dados.fullName,
                email: dados.email,
                contato: phoneNumberFormatted,
                tela: "1",
                dataRastreio: new Date(),
            };

             await rastreioUsuarioService.exec(dadosParaEnviar);

            return true;
        } catch (error) {
            console.error("❌ Erro detalhado em enviarDadosParaServidor:");
            console.error("Tipo do erro:", typeof error);
            throw error;
        }
    };

    function onSubmit() {

        handleSubmit(async (dados: Step1FormData) => {
            try {

                if (!dados.fullName || !dados.cpf || !dados.email) {
                    console.error("❌ Dados obrigatórios faltando!");
                    return;
                }

                const phoneNumberFormatted = dados.phoneNumber
                    ? formatNumeroCelular(dados.phoneNumber)
                    : "";

                setFullName(dados.fullName);
                setEmail(dados.email);
                setPhoneNumber(phoneNumberFormatted);
                setCPF(dados.cpf);

                await enviarDadosParaServidor(dados);

                await saveCurrentData();

               nextPage("step3");

            } catch (error) {
                console.error("❌ Erro completo no processo de cadastro:");
                console.error("Mensagem:", error)
            }
        })();
    }
    return (
        <>
            <S.ContentHeader>
                <S.LogoToGoBack>
                    <S.LogoContainer>
                        <S.LogoLybber src={lybber} alt="Lybber" />
                    </S.LogoContainer>
                </S.LogoToGoBack>

                <S.Title>Preencha com seus dados cadastrais!</S.Title>
            </S.ContentHeader>

            <S.ContentBody >
                <Input
                    labelColor="INPUT_LABEL_WHITE"
                    label="Nome completo:"
                    iconSize={25}
                    nativeAutoCorrect={false} 
                    nativeAutoCapitalize="words" 
                    secureTextEntry={false}
                    iconName={<IoPerson size={25} color="#000" />}
                    nativeKeyboardType="default" 
                    fieldName="fullName"
                    control={control}
                    error={errors.fullName?.message}
                    placeholder="Coloque seu nome"
                />
                <Input
                    labelColor="INPUT_LABEL_WHITE"
                    label="CPF:"
                    iconSize={25}
                    nativeAutoCorrect={false} 
                    iconName={<IoIdCard size={25} color="#000" />}
                    nativeAutoCapitalize="none" 
                    secureTextEntry={false}
                    nativeKeyboardType="number-pad"
                    mask="cpf"
                    fieldName="cpf"
                    control={control}
                    error={errors.cpf?.message}
                    placeholder="Ex: 000.000.000-00"
                />
                <Input
                    labelColor="INPUT_LABEL_WHITE"
                    label="E-mail:"
                    iconSize={25}
                    nativeAutoCorrect={false} 
                    nativeAutoCapitalize="none" 
                    secureTextEntry={false}
                    iconName={<IoMail size={25} color="#000" />}
                    nativeKeyboardType="email-address" 
                    fieldName="email"
                    control={control}
                    error={errors.email?.message}
                    placeholder="example@example.com"
                />
                <Input
                    labelColor="INPUT_LABEL_WHITE"
                    label="Número de celular: (opcional)"
                    iconSize={25}
                    mask="phone"
                    nativeAutoCorrect={false} 
                    nativeAutoCapitalize="none" 
                    secureTextEntry={false}
                    iconName={<IoCall size={25} color="#000" />}
                    nativeKeyboardType="phone-pad" 
                    fieldName="phoneNumber"
                    control={control}
                    error={errors.phoneNumber?.message}
                    placeholder="+55 (55) 95555-5555"
                />
            </S.ContentBody>
            <S.ContentFooter>
                <ButtonPersonalizado
                    title="Continuar"
                    onPress={onSubmit}
                    style={{ marginBottom: "20px" }}
                />
            </S.ContentFooter>
        </>
    );
}