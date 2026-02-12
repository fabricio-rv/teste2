import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import type { Resolver } from "react-hook-form";
import { useForm } from "react-hook-form";
import { IoCall, IoIdCard, IoMail, IoPerson } from "react-icons/io5";
import { toast } from "sonner";
import { VerificaçãoEmailCadastradoService } from "@/services/api/register/VerificacaoEmailCadastradoService";
import type { IPagesRegister } from "../../../pages/register/Register";
import { httpClientInstance } from "../../../services/httpClientInstance";
import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
import useRegisterStore from "../../../store/registes";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import { ButtonPersonalizado } from "../../button/ButtonPersonalizado/ButtonPersonalizado";
import Input from "../../input/inputText";
import { type Step1FormData, step1Schema } from "./schemas";
import * as S from "./styles";

type StepOneProps = {
  nextPage: (page_id: IPagesRegister) => void;
  onRegistrationComplete?: () => void;
};

export default function Step1({ nextPage }: StepOneProps) {
  const { setFullName, setEmail, setPhoneNumber, setCPF, setCustomer } = useRegisterStore();
  const { setDadosVerificacaoEmail } = useRegisterStore.getState();
  const navigate = useNavigate();
  const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);
  const verificaçãoEmailCadastradoService = new VerificaçãoEmailCadastradoService(
    httpClientInstance,
  );

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<Step1FormData>({
    resolver: zodResolver(step1Schema) as Resolver<Step1FormData>,
    defaultValues: {
      cpf: "",
      email: "",
      fullName: "",
      phoneNumber: "",
    },
  });

  useEffect(() => {
    // Limpa valores iniciais se necessário no futuro
  }, []);

  const enviarDadosParaServidor = async (dados: Step1FormData) => {
    try {
      const phoneNumberFormatted = dados.phoneNumber ? formatNumeroCelular(dados.phoneNumber) : "";

      const dadosParaEnviar = {
        nome: dados.fullName,
        email: dados.email,
        contato: phoneNumberFormatted,
        tela: "1",
        dataRastreio: new Date(),
        cidade: "",
        estado: "",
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

        const resp = await verificaçãoEmailCadastradoService.exec(dados.email);
        if (!resp.sucesso) {
          toast.error("O sistema se encontra indiponivel tente novamente mais tarde");
          return;
        } else if (resp.status.emailJaCadastrado) {
          // console.log("status", resp.status);
          setCustomer(resp.status.custumerId);
          if (resp.status.dataFatura !== null || resp.status.dataPagamentoPix !== null) {
            if (resp.status.possuiSenha) {
              toast.error(
                `No sistema consta que você ja possui um cadastro valido pago com o email:${dados.email}, faça o login.`,
                {
                  duration: 10000,
                },
              );
              return;
            } else {
              toast.error(
                `Verificamos que já tem um cadastro com esse email, porém falta a criação da senha de acesso. Já foi enviado uma senha temporária para seu email: ${dados.email}.`,
                {
                  duration: 10000,
                },
              );
              navigate({
                to: "/auth/primeiro-acesso",
              });
            }
          } else {
            setDadosVerificacaoEmail(resp);
            nextPage("pagamentoSemRegistro");
          }
        } else {
          const phoneNumberFormatted = dados.phoneNumber
            ? formatNumeroCelular(dados.phoneNumber)
            : "";

          setFullName(dados.fullName);
          setEmail(dados.email);
          setPhoneNumber(phoneNumberFormatted);
          setCPF(dados.cpf);

          await enviarDadosParaServidor(dados);

          nextPage("step2");
        }
      } catch (error) {
        console.error("❌ Erro completo no processo de cadastro:");
        console.error("Mensagem:", error);
      }
    })();
  }
  return (
    <>
      <S.ContentHeader>
        <S.Title>Preencha com seus dados cadastrais!</S.Title>
      </S.ContentHeader>

      <S.ContentBody>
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
