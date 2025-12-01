
import { useBusinessFormStore } from "@/store/formOpenBusiness";
import lybber from "@/assets/LogoLarge.png";
import { IoChevronBack } from "react-icons/io5";
import { useState } from "react";
import { useForm } from "react-hook-form";
import * as S from "./styles";
import { ButtonPersonalizado } from "@/components/button/ButtonPersonalizado/ButtonPersonalizado";
import Checkbox from "@/components/input/checkbox";
import { IOpenBusinessSteps } from "../../..";
import { DocumentionAccountantChangeService } from "@/services/register/DocumentionAccountantChangeService";
import { httpClientInstance } from "@/services/httpClientInstance";
import { NewCompanyService } from "@/services/register/NewCompanyService";
import { IDocumentionAccountantChangeServiceDTO } from "@/DTO/document";


interface StepPartnersProps {
    nextStep: (step: IOpenBusinessSteps) => void;
};

interface INewCompanyResponse {
    sucesso: boolean;
    mensagem: string;
    socios?: Array<{
        socioId: number;
        cpfSocio: string;
    }>;
};

export default function Step4({ nextStep }: StepPartnersProps) {
    const [envioDosDados, setEnvioDosDados] = useState(false);
    const { formData } = useBusinessFormStore();
    const [loading, setLoading] = useState(false);
    const { handleSubmit } = useForm();
    const documentionAccountantChangeService = new DocumentionAccountantChangeService(httpClientInstance);
    const newCompanyService = new NewCompanyService(httpClientInstance)

    function generateRandomSequence(): string {
        return Math.floor(10000 + Math.random() * 9000000000).toString();
    };

    const onSubmit = async () => {
        if (!envioDosDados) {
           alert( "Por favor, aceite os termos para continuar" )
            return;
        }

        setLoading(true);

        try {
            const payload = {
                capitalSocial: formData.capitalSocial,
                telefone: "",
                area: "",
                email: "xopinid6974@knilok.com",
                endereco: {
                    cep: "",
                    estado: "",
                    cidade: "",
                    bairro: "",
                    logradouro: "",
                    numero: ""
                },
                razaoSocial: formData.razaoSocial,
                atividades: formData.atividades.map(atividade => ({
                    codigo: atividade.codigo,
                    servico: atividade.servico,
                    descricao: atividade.descricao
                })),
            };

            console.log(JSON.stringify(payload, null, 2));

            const response = await newCompanyService.exec(payload) as INewCompanyResponse;

            if (response.sucesso) {
                const socioIdMap = new Map<string, number>();

                if (response.socios && response.socios.length > 0) {
                    response.socios.forEach(socioResponse => {
                        socioIdMap.set(socioResponse.cpfSocio, socioResponse.socioId);
                    });
                }
                const documentosEmpresa: IDocumentionAccountantChangeServiceDTO = [];

                if (formData.documentos?.documentoIptuDocumento && formData.documentos.documentoIptuDocumento.length > 0) {
                    formData.documentos.documentoIptuDocumento.forEach((doc, index) => {
                        if (doc.pdfbase64) {
                            const randomSeq = generateRandomSequence();
                            documentosEmpresa.push({
                                pdfbase64: doc.pdfbase64,
                                fileName: `${randomSeq}_${doc.fileName || `Iptu${index + 1}.pdf`}`
                            });
                        }
                    });
                }

                if (formData.documentos?.documentoAvcbDocumento && formData.documentos.documentoAvcbDocumento.length > 0) {
                    formData.documentos.documentoAvcbDocumento.forEach((doc, index) => {
                        if (doc.pdfbase64) {
                            const randomSeq = generateRandomSequence();
                            documentosEmpresa.push({
                                pdfbase64: doc.pdfbase64,
                                fileName: `${randomSeq}_${doc.fileName || `Avcb${index + 1}.pdf`}`
                            });
                        }
                    });
                }

                if (formData.documentos?.documentoContratoDeLocacaoDocumento && formData.documentos.documentoContratoDeLocacaoDocumento.length > 0) {
                    formData.documentos.documentoContratoDeLocacaoDocumento.forEach((doc, index) => {
                        if (doc.pdfbase64) {
                            const randomSeq = generateRandomSequence();
                            documentosEmpresa.push({
                                pdfbase64: doc.pdfbase64,
                                fileName: `${randomSeq}_${doc.fileName || `ContratoDeLocação${index + 1}.pdf`}`
                            });
                        }
                    });
                }

                const resp = await documentionAccountantChangeService.exec(documentosEmpresa);

                if (resp.sucesso) {
                    alert( "Dados enviados com sucesso")
                   // nextStep("step2");
                } else {
                    console.error("Erro ao enviar documentos da empresa")
                }
            } else {
                console.error("Erro no envio dos dados de cadastro de nova empresa");
                alert("Erro ao enviar dados basico da empresa nova")
            }

        } catch (error) {
            console.error("Erro em alguma rota, rota de cadastro , envio de documentos de empresa, envio de documento de socio", error);
           alert( "Erro ao enviar dados basico da empresa nova")
        } finally {
            setLoading(false);
        }
    };

    function onSubmitToGoBack() {
        nextStep("step3");
    };

    return (
        <S.Container>
            <S.ContentHeader>
                <S.IconToGoBack onClick={onSubmitToGoBack}>
                    <IoChevronBack size={28} color="#FFFFFF" />
                </S.IconToGoBack>
                <S.LogoToGoBack>
                    <S.LogoContainer>
                        <S.LogoLybber src={lybber} alt="Lybber Logo" />
                    </S.LogoContainer>
                </S.LogoToGoBack>
            </S.ContentHeader>
            <S.Title>Confirmação</S.Title>
            <S.Subtitle>Passo 3 de 3</S.Subtitle>
            <S.Content>
                <S.CentralizedText>
                    Após a confirmação do envio, seus dados serão analisados por nossa equipe.
                    Em breve, você receberá um retorno por e-mail com os próximos passos ou eventuais orientações adicionais.
                    Agradecemos pela sua paciência e permanecemos à disposição para qualquer dúvida.
                </S.CentralizedText>
            </S.Content>

            <S.ContentBody>
                <Checkbox
                    checked={envioDosDados}
                    onChange={setEnvioDosDados}
                    variant="white"
                >
                    <span style={{ fontWeight: "bold" }}>
                        Concordo com o envio dos dados
                    </span>
                </Checkbox>
            </S.ContentBody>

            <S.ContentFooter>
                <ButtonPersonalizado
                    title={loading ? "Enviando..." : "Finalizar"}
                    onPress={handleSubmit(onSubmit)}
                    style={{ marginBottom: 20 }}
                    disabled={!envioDosDados || loading}
                />
            </S.ContentFooter>
        </S.Container>
    );
}

