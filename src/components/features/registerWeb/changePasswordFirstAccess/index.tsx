import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import lybber from "@/assets/LogoLarge.png";
import type { IPagesRegisterWeb } from "@/pages/registerWeb/RegisterWeb";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import { httpClientInstance } from "../../../services/httpClientInstance";
import persistenceService from "../../../services/register/persistenceService";
import { RastreioUsuarioService } from "../../../services/register/rastreioUsuarioService";
import { ScreenChangePasswordFirstAccessService } from "../../../services/register/ScreenChangePasswordFirstAccessService";
import useRegisterStore from "../../../store/registes";
import { formatNumeroCelular } from "../../../utils/validarNumeroCelular";
import Input from "../../input/inputText";
import { type ChangePasswordFormData, changePasswordFormSchema } from "./changePassword";
import * as S from "./styles";

type ScreenChangePasswordFirstAccessProps = {
  nextPage?: (page_id: IPagesRegisterWeb) => void;
  onRegistrationComplete?: () => void;
  isStandalone?: boolean;
};

export default function ScreenChangePasswordFirstAccess({
  onRegistrationComplete,
  nextPage,
  isStandalone = false,
}: ScreenChangePasswordFirstAccessProps) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const screenChangePasswordFirstAccessService = new ScreenChangePasswordFirstAccessService(
    httpClientInstance,
  );
  const rastreioUsuarioService = new RastreioUsuarioService(httpClientInstance);
  const storeData = useRegisterStore.getState().getDadosCompletos();

  const {
    control,
    formState: { errors },
    handleSubmit,
    watch,
    setValue,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const watchedFields = watch();

  const loadSavedData = useCallback(async () => {
    // Não carregar dados salvos no modo standalone
    if (isStandalone) return;

    try {
      const savedProgress = await persistenceService.loadProgress();

      const changePasswordData = (
        savedProgress?.formData as { changePassword?: Partial<ChangePasswordFormData> } | undefined
      )?.changePassword;

      if (changePasswordData) {
        const { currentPassword, newPassword, confirmNewPassword } = changePasswordData;

        if (currentPassword) setValue("currentPassword", currentPassword);
        if (newPassword) setValue("newPassword", newPassword);
        if (confirmNewPassword) setValue("confirmNewPassword", confirmNewPassword);
      }
    } catch (error) {
      console.error("Erro ao carregar dados salvos do ScreenChangePasswordFirstAccess:", error);
    }
  }, [setValue, isStandalone]);

  const enviarDadosParaServidor = async () => {
    // Não enviar dados de rastreio no modo standalone
    if (isStandalone) return true;

    try {
      const phoneNumberFormatted = formatNumeroCelular(storeData.phoneNumber);

      const dadosParaEnviar = {
        nome: storeData.fullName,
        email: storeData.email,
        contato: phoneNumberFormatted,
        tela: "4",
        dataRastreio: new Date(),
        cidade: storeData.endereco.cidade,
        estado: storeData.endereco.estado,
      };

      await rastreioUsuarioService.exec(dadosParaEnviar);

      return true;
    } catch (error) {
      console.error("Erro ao enviar dados para o servidor:", error);
      throw error;
    }
  };

  const saveCurrentData = useCallback(async () => {
    // Não salvar dados no modo standalone
    if (isStandalone) return;

    try {
      const currentFormValues = watchedFields;

      const changePasswordData = {
        currentPassword: currentFormValues.currentPassword || "",
        newPassword: currentFormValues.newPassword || "",
        confirmNewPassword: currentFormValues.confirmNewPassword || "",
      };

      if (
        changePasswordData.currentPassword ||
        changePasswordData.newPassword ||
        changePasswordData.confirmNewPassword
      ) {
        const currentProgress = (await persistenceService.loadProgress()) || {
          currentPage: "screenChangePasswordFirstAccess",
          formData: {},
          timestamp: Date.now(),
        };

        const updatedProgress = {
          ...currentProgress,
          formData: {
            ...currentProgress.formData,
            changePassword: changePasswordData,
          },
          timestamp: Date.now(),
        };

        await persistenceService.saveProgress(updatedProgress);
      }
    } catch (error) {
      console.error("Erro ao salvar dados do ScreenChangePasswordFirstAccess:", error);
    }
  }, [watchedFields, isStandalone]);

  useEffect(() => {
    const fetchData = async () => {
      await loadSavedData();
      // await clearAllData();
      // nextPage("step1");
    };
    fetchData();
  }, [loadSavedData]);

  useEffect(() => {
    const subscription = watch(() => {
      saveCurrentData();
    });
    return () => subscription.unsubscribe();
  }, [watch, saveCurrentData]);

  useEffect(() => {
    return () => {
      saveCurrentData();
    };
  }, [saveCurrentData]);

  const clearAllData = async () => {
    try {
      useRegisterStore.getState().clearStore();

      await persistenceService.clearProgress();

      onRegistrationComplete?.();
    } catch (error) {
      console.error("Erro ao limpar dados após mudança de senha:", error);
      throw error;
    }
  };

  const onSubmit = async (data: ChangePasswordFormData) => {
    setLoading(true);

    try {
      if (data.newPassword !== data.confirmNewPassword) {
        alert("A nova senha e a confirmação não correspondem");
        return;
      }

      const validarUsuario = await screenChangePasswordFirstAccessService.exec({
        senhaAtual: data.currentPassword,
        senha: data.newPassword,
      });

      if (validarUsuario.sucesso) {
        alert("A sua senha foi alterada");

        if (isStandalone) {
          // Modo standalone: redireciona para login
          await clearAllData();
          navigate({
            to: "/auth/login",
            search: {
              success: "Senha alterada com sucesso! Faça login com sua nova senha.",
            },
          });
        } else {
          // Modo registro: continua o fluxo
          await enviarDadosParaServidor();
          await clearAllData();
          nextPage?.("registerBusisness");
        }
      } else {
        alert("Erro ao alterar a senha");
      }
    } catch {
      alert("Ocorreu um erro ao atualizar a senha");
    } finally {
      setLoading(false);
    }
  };

  return (
    <S.Container>
      <S.ContentHeader>
        <S.LogoToGoBack>
          <S.LogoContainer>
            <S.LogoLybber src={lybber} alt="Lybber Logo" />
          </S.LogoContainer>
        </S.LogoToGoBack>
        <S.Title>Insira sua senha temporária enviada por email e crie uma nova senha</S.Title>
      </S.ContentHeader>

      <S.ContentBody onlyGap>
        <Input
          labelColor="INPUT_LABEL_WHITE"
          control={control}
          fieldName="currentPassword"
          placeholder="Digite sua senha temporária"
          secureTextEntry={true}
          label="Senha temporária"
          error={errors.currentPassword?.message}
        />

        <Input
          labelColor="INPUT_LABEL_WHITE"
          control={control}
          fieldName="newPassword"
          placeholder="Crie uma nova senha"
          secureTextEntry={true}
          label="Nova senha"
          error={errors.newPassword?.message}
        />

        <Input
          labelColor="INPUT_LABEL_WHITE"
          control={control}
          fieldName="confirmNewPassword"
          placeholder="Confirme a nova senha"
          secureTextEntry={true}
          label="Confirmar senha"
          error={errors.confirmNewPassword?.message}
        />
      </S.ContentBody>

      <S.ContentFooter>
        <ButtonPersonalizado
          title={loading ? "Processando..." : "Continuar"}
          onPress={handleSubmit(onSubmit)}
          disabled={loading}
          style={{ marginBottom: 20 }}
        />
      </S.ContentFooter>
    </S.Container>
  );
}
