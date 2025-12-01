import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { ButtonPersonalizado } from "../../../components/button/ButtonPersonalizado/ButtonPersonalizado";
import type { IPagesRegister } from "../../../pages/register/Register";
import { httpClientInstance } from "../../../services/httpClientInstance";
import { ScreenChangePasswordFirstAccessService } from "../../../services/register/ScreenChangePasswordFirstAccessService";
import useRegisterStore from "../../../store/registes";
import Input from "../../input/inputText";
import { type ChangePasswordFormData, changePasswordFormSchema } from "./changePassword";
import * as S from "./styles";

type ScreenChangePasswordFirstAccessProps = {
  nextPage: (page_id: IPagesRegister) => void;
  onRegistrationComplete?: () => void;
};

export default function ScreenChangePasswordFirstAccess({
  onRegistrationComplete,
  nextPage,
}: ScreenChangePasswordFirstAccessProps) {
  const [loading, setLoading] = useState(false);
  const screenChangePasswordFirstAccessService = new ScreenChangePasswordFirstAccessService(
    httpClientInstance,
  );

  const {
    control,
    formState: { errors },
    handleSubmit,
  } = useForm<ChangePasswordFormData>({
    resolver: zodResolver(changePasswordFormSchema),
    defaultValues: {
      currentPassword: "",
      newPassword: "",
      confirmNewPassword: "",
    },
  });

  const clearAllData = async () => {
    try {
      useRegisterStore.getState().clearStore();

      // persistência removida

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
        email: "",
        senhaTemporaria: data.currentPassword,
        novaSenha: data.newPassword,
      });

      if (validarUsuario.sucesso) {
        alert("A sua senha foi alterada");

        await clearAllData();
        nextPage("step1");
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
