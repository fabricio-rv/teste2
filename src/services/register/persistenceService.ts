export interface RegisterProgress {
    currentPage: string;
    formData: {
        step1?: {
            fullName: string;
            cpf: string;
            email: string;
            phoneNumber: string;
        };
        step2?: {
            atividadeRegistro: string;
        };
        step3?: {
            cep: string;
            estado: string;
            cidade: string;
            bairro: string;
            logradouro: string;
            numero: string;
        };
        planos?: {
            planoSelecionado: any;
        };
        pagamento?: {
            paymentMethod: string;
            nomeTitular: string;
            cpfDoCartao: string;
        };
    };
    timestamp: number;
}

class PersistenceService {
    private readonly STORAGE_KEY = 'register_progress';

    async saveProgress(progress: RegisterProgress): Promise<void> {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(progress));
        } catch (error) {
            console.error('Erro ao salvar progresso:', error);
            throw error;
        }
    }

    async loadProgress(): Promise<RegisterProgress | null> {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            if (data) {
                return JSON.parse(data) as RegisterProgress;
            }
            return null;
        } catch (error) {
            console.error('Erro ao carregar progresso:', error);
            return null;
        }
    }

    async clearProgress(): Promise<void> {
        try {
            localStorage.removeItem(this.STORAGE_KEY);
        } catch (error) {
            console.error('Erro ao limpar progresso:', error);
            throw error;
        }
    }

    isProgressRecent(progress: RegisterProgress): boolean {
        const TWENTY_FOUR_HOURS = 24 * 60 * 60 * 1000;
        return Date.now() - progress.timestamp < TWENTY_FOUR_HOURS;
    }
}

export default new PersistenceService();