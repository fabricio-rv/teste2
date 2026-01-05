export interface MunicipioItem {
    value: string; 
    label: string; 
    nome?: string;
    uf?: string;
}

export interface MunicipioSelectProps {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
    disabled?: boolean;
    error?: string;
    showSearch?: boolean;
    onSearch?: (search: string) => void;
}