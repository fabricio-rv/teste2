export interface IGetIpService {
  exec(): Promise<string>;
}

export class IpService implements IGetIpService {
  async exec(): Promise<string> {
    try {
      const response = await fetch("https://api.ipify.org?format=json");
      const data = await response.json();
      return data.ip as string;
    } catch (error) {
      console.warn("Não foi possível obter o IP público:", error);
      return "unknown";
    }
  }
}
