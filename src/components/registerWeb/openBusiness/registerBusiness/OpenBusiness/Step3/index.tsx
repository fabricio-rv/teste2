

import { IOpenBusinessSteps } from "../../..";
import * as S from "./styles";
import { ButtonPersonalizado } from "@/components/button/ButtonPersonalizado/ButtonPersonalizado";
import InputSelect from "@/components/input/inputSelect";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useBusinessFormStore } from "@/store/formOpenBusiness";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import AlertBox from "@/components/alertBox";
import lybber from "@/assets/LogoLarge.png";
import { IoChevronBack, IoClose } from "react-icons/io5";
import { AtividadeDTO } from "@/DTO/company";
import { ListBusinessActivitiesService } from "@/services/register/ListBusinessActivitiesService";
import { httpClientInstance } from "@/services/httpClientInstance";

interface StepThreeProps {
    nextStep: (step: IOpenBusinessSteps) => void;
    onBack?: () => void;
}

const schema = z.object({
    atividadePrimaria: z.string().min(1, "Atividade Primária é requerida"),
    atividadeSecundaria: z.string(),
});

type FormData = z.infer<typeof schema>;

export default function Step3({ nextStep, onBack }: StepThreeProps) {
    const listBusinessActivitiesService = new ListBusinessActivitiesService(httpClientInstance);
    const [loading, setLoading] = useState(false);
    const [primaryActivity, setPrimaryActivity] = useState<AtividadeDTO>({} as AtividadeDTO);
    const [secondaryActivities, setSecondaryActivities] = useState<AtividadeDTO[]>([]);
    const { updateFormData } = useBusinessFormStore();

    const {
        control,
        handleSubmit,
        formState: { errors, isValid },
        clearErrors,
        setError,
    } = useForm<FormData>({
        resolver: zodResolver(schema),
        mode: "onSubmit",
        defaultValues: {
            atividadePrimaria: "",
            atividadeSecundaria: "",
        },
    });

    const {
        data: cnaeList,
        isError: isErrorCnaeList,
        error: errorCnaeList,
    } = useQuery({
        queryKey: ["business-activities"],
        queryFn: async () => {
            const res = await listBusinessActivitiesService.exec();
            const cnaeData = Array.isArray(res) ? res : (res as any).dados ?? [];
            return cnaeData.map((cnae: any) => ({
                label: cnae.descricao,
                value: cnae.codigo,
                cnae: {
                    codigo: cnae.codigo,
                    descricao: cnae.descricao,
                    servico: cnae.servico,
                } as AtividadeDTO,
            }));
        },
    });

    useEffect(() => {
        if (isErrorCnaeList) {
            console.error("Erro ao carregar CNAE:", errorCnaeList);
            alert("Erro ao carregar lista de atividades");
        }
    }, [isErrorCnaeList, errorCnaeList]);

    const onSubmit = async (data: FormData) => {
        if (!data.atividadePrimaria) {
            return;
        }

        setLoading(true);
        try {
            const atividades = [
                {
                    codigo: primaryActivity.codigo,
                    descricao: primaryActivity.descricao,
                    servico: primaryActivity.servico,
                },
                ...secondaryActivities.map((atividade) => ({
                    codigo: atividade.codigo,
                    descricao: atividade.descricao,
                    servico: atividade.servico,
                })),
            ];

            updateFormData({
                atividades: atividades
            });

            nextStep("step4");
        } catch (error) {
            alert("Ocorreu um erro ao registrar a empresa");
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const handleChangeSecondaryActivities = (codigo: string) => {
        if (secondaryActivities.length >= 9) {
            setError("atividadeSecundaria", {
                message: "Limite máximo de 10 atividades atingido (1 primária + 9 secundárias)",
            });
            return;
        }

        if (secondaryActivities.some((item) => item.codigo === codigo)) {
            setError("atividadeSecundaria", {
                message: "Esta atividade já foi adicionada",
            });
            return;
        }

        if (primaryActivity?.codigo === codigo) {
            setError("atividadeSecundaria", {
                message: "Esta já é sua atividade primária",
            });
            return;
        }

        clearErrors("atividadeSecundaria");

        const cnae = cnaeList?.find((item: any) => item.cnae.codigo === codigo);
        if (!cnae) return;

        setSecondaryActivities((prev) => [...prev, cnae.cnae]);
    };

    const handleRemoveSecondaryActivity = (codigo: string) => {
        setSecondaryActivities((prev) => prev.filter((item) => item.codigo !== codigo));
    };

    const handleBack = () => {
        if (onBack) {
            onBack();
        } else {
            nextStep("step2");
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
            </S.ContentHeader>

            <S.Title>Atividade Econômica</S.Title>
            <S.Subtitle>Passo 2 de 3</S.Subtitle>
            <S.Description>
                Precisamos saber quais serão as atividades exercidas pela sua
                empresa (CNAE)
            </S.Description>

            <S.Content>
                <AlertBox
                    type="info"
                    message="A lista de CNAE são as atividades que serão exercidas pela empresa"
                />

                <InputSelect
                    data={cnaeList ?? []}
                    search={true}
                    control={control}
                    fieldName="atividadePrimaria"
                    label="Atividade Primária"
                    labelColor="INPUT_LABEL_WHITE"
                    placeholder="Digite para buscar"
                    onChange={({ value }) => {
                        const selected = cnaeList?.find((item: any) => item.value === value);
                        if (!selected) return;
                        setPrimaryActivity(selected.cnae);
                    }}
                    error={errors.atividadePrimaria?.message}
                />

                <InputSelect
                    data={cnaeList ?? []}
                    control={control}
                    fieldName="atividadeSecundaria"
                    search={true}
                    label="Atividades Secundárias"
                    labelColor="INPUT_LABEL_WHITE"
                    value=""
                    placeholder="Digite para buscar"
                    onChange={({ value }) => handleChangeSecondaryActivities(value)}
                    error={errors.atividadeSecundaria?.message}
                />

                <AlertBox
                    type="warning"
                    message={`${secondaryActivities.length}/9 atividades secundárias adicionadas (máximo 10 atividades no total)`}
                />

                {secondaryActivities.length > 0 && (
                    <S.ContainerCnaeList>
                        <S.CnaeList>
                            {secondaryActivities.map((atividade) => (
                                <S.CnaeListItem key={atividade.codigo}>
                                    <S.CnaeListItemTitle>
                                        {atividade.descricao}
                                    </S.CnaeListItemTitle>
                                    <S.CnaeListItemDeleteIcon
                                        onClick={() => handleRemoveSecondaryActivity(atividade.codigo)}
                                    >
                                        <IoClose size={20} color="#dbdbdb" />
                                    </S.CnaeListItemDeleteIcon>
                                </S.CnaeListItem>
                            ))}
                        </S.CnaeList>
                    </S.ContainerCnaeList>
                )}
            </S.Content>

            <S.ContentFooter>
                <ButtonPersonalizado
                    title={loading ? "Processando..." : "Continuar"}
                    onPress={handleSubmit(onSubmit)}
                    disabled={!isValid || loading}
                    style={{ marginTop: 20, width: '100%' }}
                />
            </S.ContentFooter>
        </S.Container>
    );
}